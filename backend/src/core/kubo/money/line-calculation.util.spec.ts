import { Prisma } from '@prisma/client';

import {
  calculatePurchaseLine,
  calculatePurchaseTotals,
  calculateSaleLine,
  calculateSaleTotals,
} from './line-calculation.util';

describe('line calculation utilities', () => {
  it('calculates a sale line with the current ITBIS and discount behavior', () => {
    const line = calculateSaleLine({
      productId: 'product-1',
      quantity: '2',
      unitPrice: '100.00',
      discount: '10.00',
    });

    expect(line.subtotal.toFixed(2)).toBe('200.00');
    expect(line.discount.toFixed(2)).toBe('10.00');
    expect(line.taxRate.toFixed(2)).toBe('18.00');
    expect(line.taxAmount.toFixed(2)).toBe('34.20');
    expect(line.total.toFixed(2)).toBe('224.20');
  });

  it('calculates sale totals from subtotal, discount and ITBIS, not line total', () => {
    const line = calculateSaleLine({
      productId: 'product-1',
      quantity: '1',
      unitPrice: '100.00',
    });

    const totals = calculateSaleTotals([
      { ...line, total: new Prisma.Decimal('999.99') },
    ]);

    expect(totals.subtotal.toFixed(2)).toBe('100.00');
    expect(totals.discountTotal.toFixed(2)).toBe('0.00');
    expect(totals.itbisTotal.toFixed(2)).toBe('18.00');
    expect(totals.total.toFixed(2)).toBe('118.00');
  });

  it('calculates a purchase line without introducing discounts', () => {
    const line = calculatePurchaseLine({
      productId: 'product-1',
      description: 'Cafe',
      quantity: '3',
      unitCost: '50.00',
    });

    expect(line.subtotal.toFixed(2)).toBe('150.00');
    expect(line.taxRate.toFixed(2)).toBe('18.00');
    expect(line.taxAmount.toFixed(2)).toBe('27.00');
    expect(line.total.toFixed(2)).toBe('177.00');
  });

  it('calculates purchase totals with the current aggregate behavior', () => {
    const lines = [
      calculatePurchaseLine({
        description: 'A',
        quantity: '1',
        unitCost: '100.00',
      }),
      calculatePurchaseLine({
        description: 'B',
        quantity: '2',
        unitCost: '50.00',
        taxRate: '0',
      }),
    ];

    const totals = calculatePurchaseTotals(lines);

    expect(totals.subtotal.toFixed(2)).toBe('200.00');
    expect(totals.itbisTotal.toFixed(2)).toBe('18.00');
    expect(totals.total.toFixed(2)).toBe('218.00');
  });
});
