import { BadRequestException, Injectable } from '@nestjs/common';
import { PaymentMethod, Prisma } from '@prisma/client';

import { sumDecimals, toDecimal } from '../../../shared/utils/decimal.util';

type CorporateBenefitTransactionClient = Prisma.TransactionClient;

export type CorporateBenefitAmounts = {
  subsidyAmount: Prisma.Decimal;
  creditAmount: Prisma.Decimal;
  hasCorporateBenefits: boolean;
};

export type CorporateBenefitSettlementInput = {
  employeeId?: string;
  subsidyAmount: Prisma.Decimal;
  creditAmount: Prisma.Decimal;
};

@Injectable()
export class CorporateBenefitSettlementService {
  calculateBenefitAmounts(
    payments: Array<{ method: PaymentMethod; amount: string }>,
  ): CorporateBenefitAmounts {
    const subsidyAmount = sumDecimals(
      payments
        .filter((payment) => payment.method === PaymentMethod.VOUCHER)
        .map((payment) => toDecimal(payment.amount)),
    );
    const creditAmount = sumDecimals(
      payments
        .filter((payment) => payment.method === PaymentMethod.CREDIT)
        .map((payment) => toDecimal(payment.amount)),
    );

    return {
      subsidyAmount,
      creditAmount,
      hasCorporateBenefits: this.hasCorporateBenefits(subsidyAmount, creditAmount),
    };
  }

  async validate(
    tx: CorporateBenefitTransactionClient,
    input: CorporateBenefitSettlementInput,
  ): Promise<void> {
    if (!this.hasCorporateBenefits(input.subsidyAmount, input.creditAmount)) {
      return;
    }

    if (!input.employeeId) {
      throw new BadRequestException('Employee is required for subsidy or credit payments');
    }

    const employee = await tx.employee.findUnique({
      where: { id: input.employeeId },
    });

    if (!employee || !employee.isActive) {
      throw new BadRequestException('Employee not found or inactive');
    }

    if (input.subsidyAmount.gt(employee.subsidyBalance)) {
      throw new BadRequestException('Insufficient subsidy balance');
    }

    if (input.creditAmount.gt(employee.creditBalance)) {
      throw new BadRequestException('Insufficient credit balance');
    }
  }

  async apply(
    tx: CorporateBenefitTransactionClient,
    input: CorporateBenefitSettlementInput,
  ): Promise<void> {
    if (!this.hasCorporateBenefits(input.subsidyAmount, input.creditAmount)) {
      return;
    }

    if (!input.employeeId) {
      throw new BadRequestException('Employee is required for subsidy or credit payments');
    }

    await tx.employee.update({
      where: { id: input.employeeId },
      data: {
        subsidyBalance: { decrement: input.subsidyAmount },
        creditBalance: { decrement: input.creditAmount },
      },
    });
  }

  private hasCorporateBenefits(
    subsidyAmount: Prisma.Decimal,
    creditAmount: Prisma.Decimal,
  ): boolean {
    return !subsidyAmount.isZero() || !creditAmount.isZero();
  }
}
