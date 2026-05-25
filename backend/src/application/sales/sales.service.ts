import { BadRequestException, Injectable } from '@nestjs/common';
import { InventoryMovementType, SaleStatus } from '@prisma/client';

import { CashSettlementService } from '../../core/kubo/cash/cash-settlement.service';
import { InventoryLedgerService } from '../../core/kubo/inventory/inventory-ledger.service';
import {
  calculateSaleLine,
  calculateSaleTotals,
} from '../../core/kubo/money/line-calculation.util';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CorporateBenefitSettlementService } from '../../modules/store/corporate-benefits/corporate-benefit-settlement.service';
import { PaginationQueryDto, toPaginationArgs } from '../../shared/dto/pagination.dto';
import { roundCurrency, sumDecimals, toDecimal } from '../../shared/utils/decimal.util';
import { CreateSaleDto } from './dto/sales.dto';

@Injectable()
export class SalesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cashSettlement: CashSettlementService,
    private readonly inventoryLedger: InventoryLedgerService,
    private readonly corporateBenefits: CorporateBenefitSettlementService,
  ) {}

  listSales(query: PaginationQueryDto) {
    return this.prisma.sale.findMany({
      ...toPaginationArgs(query),
      orderBy: { soldAt: 'desc' },
      include: {
        customer: true,
        employee: true,
        fiscalDocument: true,
        lines: { include: { product: true } },
        payments: true,
      },
    });
  }

  async createSale(dto: CreateSaleDto) {
    const calculatedLines = dto.lines.map((line) => calculateSaleLine(line));
    const { subtotal, discountTotal, itbisTotal, total } =
      calculateSaleTotals(calculatedLines);
    const paidTotal = roundCurrency(sumDecimals(dto.payments.map((payment) => toDecimal(payment.amount))));
    const { subsidyAmount, creditAmount, hasCorporateBenefits } =
      this.corporateBenefits.calculateBenefitAmounts(dto.payments);
    const cashAmount = this.cashSettlement.calculateCashAmount(dto.payments);

    if (!paidTotal.equals(total)) {
      throw new BadRequestException('Sale payments must match sale total');
    }

    return this.prisma.$transaction(async (tx) => {
      await this.corporateBenefits.validate(tx, {
        employeeId: dto.employeeId,
        subsidyAmount,
        creditAmount,
      });

      const sale = await tx.sale.create({
        data: {
          branchId: dto.branchId,
          posDeviceId: dto.posDeviceId,
          customerId: dto.customerId,
          employeeId: dto.employeeId,
          fiscalDocumentId: dto.fiscalDocumentId,
          status: SaleStatus.COMPLETED,
          receiptNumber: dto.receiptNumber ?? this.createReceiptNumber(),
          subtotal,
          discountTotal,
          itbisTotal,
          total,
          offlineUuid: dto.offlineUuid,
          lines: {
            create: calculatedLines.map((line) => ({
              productId: line.productId,
              quantity: line.quantity,
              unitPrice: line.unitPrice,
              discount: line.discount,
              taxRate: line.taxRate,
              taxAmount: line.taxAmount,
              total: line.total,
            })),
          },
          payments: {
            create: dto.payments.map((payment) => ({
              method: payment.method,
              amount: toDecimal(payment.amount),
              reference: payment.reference,
            })),
          },
        },
        include: {
          lines: true,
          payments: true,
          fiscalDocument: true,
        },
      });

      if (hasCorporateBenefits) {
        await this.corporateBenefits.apply(tx, {
          employeeId: dto.employeeId,
          subsidyAmount,
          creditAmount,
        });
      }

      if (dto.warehouseId) {
        for (const line of calculatedLines) {
          await this.inventoryLedger.recordMovement(tx, {
            branchId: dto.branchId,
            warehouseId: dto.warehouseId,
            productId: line.productId,
            type: InventoryMovementType.SALE,
            quantity: line.quantity,
            referenceType: 'SALE',
            referenceId: sale.id,
          });
        }
      }

      await this.cashSettlement.recordSalePayment(tx, {
        cashSessionId: dto.cashSessionId,
        cashAmount,
        saleId: sale.id,
      });

      return sale;
    });
  }

  private createReceiptNumber(): string {
    return `POS-${Date.now()}`;
  }
}
