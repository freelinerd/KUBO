import { Injectable, NotFoundException } from '@nestjs/common';
import { CashMovementType, CashSessionStatus, Prisma } from '@prisma/client';

import { CashSessionEntity } from '../../core/cash/entities/cash-session.entity';
import { MoneyValueObject } from '../../core/fiscal/value-objects/money.value-object';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { PaginationQueryDto, toPaginationArgs } from '../../shared/dto/pagination.dto';
import { toDecimal } from '../../shared/utils/decimal.util';
import {
  CloseCashSessionDto,
  OpenCashSessionDto,
  RecordCashMovementDto,
} from './dto/cash.dto';

@Injectable()
export class CashService {
  constructor(private readonly prisma: PrismaService) {}

  async openSession(dto: OpenCashSessionDto) {
    const openingAmount = toDecimal(dto.openingAmount);

    return this.prisma.$transaction(async (tx) => {
      const session = await tx.cashSession.create({
        data: {
          branchId: dto.branchId,
          posDeviceId: dto.posDeviceId,
          openedByUserId: dto.openedByUserId,
          openingAmount,
          expectedCash: openingAmount,
        },
      });

      await tx.cashMovement.create({
        data: {
          cashSessionId: session.id,
          type: CashMovementType.OPENING_FLOAT,
          amount: openingAmount,
          notes: 'Opening cash float',
        },
      });

      return session;
    });
  }

  listSessions(query: PaginationQueryDto) {
    return this.prisma.cashSession.findMany({
      ...toPaginationArgs(query),
      orderBy: { openedAt: 'desc' },
      include: { branch: true, posDevice: true, movements: true, closures: true },
    });
  }

  async recordMovement(dto: RecordCashMovementDto) {
    const amount = toDecimal(dto.amount);
    const signedAmount = this.toSignedCashAmount(dto.type, amount);

    return this.prisma.$transaction(async (tx) => {
      const movement = await tx.cashMovement.create({
        data: {
          cashSessionId: dto.cashSessionId,
          type: dto.type,
          amount,
          reference: dto.reference,
          notes: dto.notes,
        },
      });

      await tx.cashSession.update({
        where: { id: dto.cashSessionId },
        data: {
          expectedCash: { increment: signedAmount },
        },
      });

      return movement;
    });
  }

  async closeSession(dto: CloseCashSessionDto) {
    return this.prisma.$transaction(async (tx) => {
      const session = await tx.cashSession.findUnique({
        where: { id: dto.cashSessionId },
      });

      if (!session) {
        throw new NotFoundException('Cash session not found');
      }

      const countedCash = toDecimal(dto.countedCash);
      const difference = toDecimal(
        CashSessionEntity.calculateDifference(
          MoneyValueObject.fromDecimal(session.expectedCash.toFixed(2)),
          MoneyValueObject.fromDecimal(countedCash.toFixed(2)),
        ).toDecimalString(),
      );
      const lastClosure = await tx.cashClosure.aggregate({
        where: {
          cashSessionId: dto.cashSessionId,
          closureType: dto.closureType,
        },
        _max: { sequence: true },
      });
      const sequence = (lastClosure._max.sequence ?? 0) + 1;

      const closure = await tx.cashClosure.create({
        data: {
          cashSessionId: dto.cashSessionId,
          closureType: dto.closureType,
          sequence,
          expectedCash: session.expectedCash,
          countedCash,
          difference,
          closedBy: dto.closedByUserId,
          notes: dto.notes,
        },
      });

      if (CashSessionEntity.shouldFinalizeSession(dto.closureType)) {
        // Z closure is the fiscal end of shift. After this update, POS terminals
        // must open a new cash session before accepting more cash sales.
        await tx.cashSession.update({
          where: { id: dto.cashSessionId },
          data: {
            status: CashSessionStatus.Z_CLOSED,
            closedAt: new Date(),
            countedCash,
            difference,
          },
        });
      }

      return closure;
    });
  }

  private toSignedCashAmount(
    type: CashMovementType,
    amount: Prisma.Decimal,
  ): Prisma.Decimal {
    if (type === CashMovementType.CASH_OUT || type === CashMovementType.REFUND) {
      return amount.mul(-1);
    }

    return amount;
  }
}
