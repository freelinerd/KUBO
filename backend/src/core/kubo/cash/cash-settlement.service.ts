import { Injectable } from '@nestjs/common';
import { CashMovementType, PaymentMethod, Prisma } from '@prisma/client';

import { sumDecimals, toDecimal } from '../../../shared/utils/decimal.util';

type CashSettlementTransactionClient = Prisma.TransactionClient;

export type CashSettlementSalePaymentInput = {
  cashSessionId?: string;
  cashAmount: Prisma.Decimal;
  saleId: string;
};

@Injectable()
export class CashSettlementService {
  calculateCashAmount(
    payments: Array<{ method: PaymentMethod; amount: string }>,
  ): Prisma.Decimal {
    return sumDecimals(
      payments
        .filter((payment) => payment.method === PaymentMethod.CASH)
        .map((payment) => toDecimal(payment.amount)),
    );
  }

  async recordSalePayment(
    tx: CashSettlementTransactionClient,
    input: CashSettlementSalePaymentInput,
  ): Promise<void> {
    const { cashSessionId, cashAmount, saleId } = input;

    if (cashSessionId && !cashAmount.isZero()) {
      await tx.cashMovement.create({
        data: {
          cashSessionId,
          type: CashMovementType.SALE_PAYMENT,
          amount: cashAmount,
          reference: saleId,
        },
      });

      await tx.cashSession.update({
        where: { id: cashSessionId },
        data: {
          expectedCash: { increment: cashAmount },
        },
      });
    }
  }
}
