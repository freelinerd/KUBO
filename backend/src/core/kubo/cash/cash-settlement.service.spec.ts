import { CashMovementType, PaymentMethod, Prisma } from '@prisma/client';

import { CashSettlementService } from './cash-settlement.service';

describe('CashSettlementService', () => {
  const service = new CashSettlementService();

  it('calculates cash amount from CASH payments only', () => {
    const cashAmount = service.calculateCashAmount([
      { method: PaymentMethod.CASH, amount: '100.00' },
      { method: PaymentMethod.CARD, amount: '50.00' },
      { method: PaymentMethod.CASH, amount: '25.50' },
      { method: PaymentMethod.CREDIT, amount: '10.00' },
    ]);

    expect(cashAmount.toFixed(2)).toBe('125.50');
  });

  it('does not record a sale payment without cash session', async () => {
    const tx = {
      cashMovement: { create: jest.fn() },
      cashSession: { update: jest.fn() },
    } as unknown as Prisma.TransactionClient;

    await service.recordSalePayment(tx, {
      cashSessionId: undefined,
      cashAmount: new Prisma.Decimal('100.00'),
      saleId: 'sale-1',
    });

    expect(tx.cashMovement.create).not.toHaveBeenCalled();
    expect(tx.cashSession.update).not.toHaveBeenCalled();
  });

  it('does not record a sale payment when cash amount is zero', async () => {
    const tx = {
      cashMovement: { create: jest.fn() },
      cashSession: { update: jest.fn() },
    } as unknown as Prisma.TransactionClient;

    await service.recordSalePayment(tx, {
      cashSessionId: 'cash-session-1',
      cashAmount: new Prisma.Decimal('0'),
      saleId: 'sale-1',
    });

    expect(tx.cashMovement.create).not.toHaveBeenCalled();
    expect(tx.cashSession.update).not.toHaveBeenCalled();
  });

  it('records cash movement and increments expected cash inside the provided transaction', async () => {
    const create = jest.fn().mockResolvedValue({});
    const update = jest.fn().mockResolvedValue({});
    const tx = {
      cashMovement: { create },
      cashSession: { update },
    } as unknown as Prisma.TransactionClient;

    await service.recordSalePayment(tx, {
      cashSessionId: 'cash-session-1',
      cashAmount: new Prisma.Decimal('100.00'),
      saleId: 'sale-1',
    });

    const createCall = create.mock.calls[0]?.[0] as {
      data: {
        cashSessionId: string;
        type: CashMovementType;
        amount: Prisma.Decimal;
        reference: string;
      };
    };
    const updateCall = update.mock.calls[0]?.[0] as {
      where: { id: string };
      data: {
        expectedCash: { increment: Prisma.Decimal };
      };
    };

    expect(createCall.data.cashSessionId).toBe('cash-session-1');
    expect(createCall.data.type).toBe(CashMovementType.SALE_PAYMENT);
    expect(createCall.data.amount.toFixed(2)).toBe('100.00');
    expect(createCall.data.reference).toBe('sale-1');
    expect(updateCall.where).toEqual({ id: 'cash-session-1' });
    expect(updateCall.data.expectedCash.increment.toFixed(2)).toBe('100.00');
  });
});
