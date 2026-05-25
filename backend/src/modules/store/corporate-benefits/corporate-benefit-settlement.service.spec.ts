import { PaymentMethod, Prisma } from '@prisma/client';

import { CorporateBenefitSettlementService } from './corporate-benefit-settlement.service';

describe('CorporateBenefitSettlementService', () => {
  const service = new CorporateBenefitSettlementService();

  it('calculates subsidy and credit amounts from sale payments', () => {
    const result = service.calculateBenefitAmounts([
      { method: PaymentMethod.VOUCHER, amount: '100.00' },
      { method: PaymentMethod.CREDIT, amount: '50.00' },
      { method: PaymentMethod.CASH, amount: '25.00' },
    ]);

    expect(result.subsidyAmount.toFixed(2)).toBe('100.00');
    expect(result.creditAmount.toFixed(2)).toBe('50.00');
    expect(result.hasCorporateBenefits).toBe(true);
  });

  it('does not require an employee when there are no corporate benefits', async () => {
    const tx = {
      employee: {
        findUnique: jest.fn(),
      },
    } as unknown as Prisma.TransactionClient;

    await expect(
      service.validate(tx, {
        employeeId: undefined,
        subsidyAmount: new Prisma.Decimal('0'),
        creditAmount: new Prisma.Decimal('0'),
      }),
    ).resolves.toBeUndefined();

    expect(tx.employee.findUnique).not.toHaveBeenCalled();
  });

  it('keeps the current error when benefits are used without employee', async () => {
    const tx = {} as Prisma.TransactionClient;

    await expect(
      service.validate(tx, {
        employeeId: undefined,
        subsidyAmount: new Prisma.Decimal('1.00'),
        creditAmount: new Prisma.Decimal('0'),
      }),
    ).rejects.toThrow('Employee is required for subsidy or credit payments');
  });

  it('keeps the current error when employee is inactive or missing', async () => {
    const tx = {
      employee: {
        findUnique: jest.fn().mockResolvedValue(null),
      },
    } as unknown as Prisma.TransactionClient;

    await expect(
      service.validate(tx, {
        employeeId: 'employee-1',
        subsidyAmount: new Prisma.Decimal('1.00'),
        creditAmount: new Prisma.Decimal('0'),
      }),
    ).rejects.toThrow('Employee not found or inactive');
  });

  it('keeps the current error for insufficient subsidy balance', async () => {
    const tx = {
      employee: {
        findUnique: jest.fn().mockResolvedValue({
          isActive: true,
          subsidyBalance: new Prisma.Decimal('5.00'),
          creditBalance: new Prisma.Decimal('100.00'),
        }),
      },
    } as unknown as Prisma.TransactionClient;

    await expect(
      service.validate(tx, {
        employeeId: 'employee-1',
        subsidyAmount: new Prisma.Decimal('10.00'),
        creditAmount: new Prisma.Decimal('0'),
      }),
    ).rejects.toThrow('Insufficient subsidy balance');
  });

  it('keeps the current error for insufficient credit balance', async () => {
    const tx = {
      employee: {
        findUnique: jest.fn().mockResolvedValue({
          isActive: true,
          subsidyBalance: new Prisma.Decimal('100.00'),
          creditBalance: new Prisma.Decimal('5.00'),
        }),
      },
    } as unknown as Prisma.TransactionClient;

    await expect(
      service.validate(tx, {
        employeeId: 'employee-1',
        subsidyAmount: new Prisma.Decimal('0'),
        creditAmount: new Prisma.Decimal('10.00'),
      }),
    ).rejects.toThrow('Insufficient credit balance');
  });

  it('applies subsidy and credit decrements inside the provided transaction', async () => {
    const update = jest.fn().mockResolvedValue({});
    const tx = {
      employee: { update },
    } as unknown as Prisma.TransactionClient;

    await service.apply(tx, {
      employeeId: 'employee-1',
      subsidyAmount: new Prisma.Decimal('10.00'),
      creditAmount: new Prisma.Decimal('20.00'),
    });

    const call = update.mock.calls[0]?.[0] as {
      where: { id: string };
      data: {
        subsidyBalance: { decrement: Prisma.Decimal };
        creditBalance: { decrement: Prisma.Decimal };
      };
    };

    expect(call.where).toEqual({ id: 'employee-1' });
    expect(call.data.subsidyBalance.decrement.toFixed(2)).toBe('10.00');
    expect(call.data.creditBalance.decrement.toFixed(2)).toBe('20.00');
  });
});
