import type { Prisma } from '@prisma/client';

import {
  type DecimalInput,
  roundCurrency,
  sumDecimals,
  toDecimal,
} from '../../../shared/utils/decimal.util';

export type CalculatedSaleLine = {
  productId: string;
  quantity: Prisma.Decimal;
  unitPrice: Prisma.Decimal;
  discount: Prisma.Decimal;
  taxRate: Prisma.Decimal;
  taxAmount: Prisma.Decimal;
  total: Prisma.Decimal;
  subtotal: Prisma.Decimal;
};

export type CalculatedPurchaseLine = {
  productId?: string;
  description: string;
  quantity: Prisma.Decimal;
  unitCost: Prisma.Decimal;
  taxRate: Prisma.Decimal;
  taxAmount: Prisma.Decimal;
  total: Prisma.Decimal;
  subtotal: Prisma.Decimal;
};

export function calculateSaleLine(input: {
  productId: string;
  quantity: DecimalInput;
  unitPrice: DecimalInput;
  discount?: DecimalInput;
  taxRate?: DecimalInput;
}): CalculatedSaleLine {
  const quantity = toDecimal(input.quantity);
  const unitPrice = toDecimal(input.unitPrice);
  const discount = toDecimal(input.discount ?? '0');
  const taxRate = toDecimal(input.taxRate ?? '18');
  const subtotal = roundCurrency(unitPrice.mul(quantity));
  const taxableBase = subtotal.sub(discount);
  const taxAmount = roundCurrency(taxableBase.mul(taxRate).div(100));
  const total = roundCurrency(taxableBase.add(taxAmount));

  return {
    productId: input.productId,
    quantity,
    unitPrice,
    discount,
    taxRate,
    taxAmount,
    total,
    subtotal,
  };
}

export function calculatePurchaseLine(input: {
  productId?: string;
  description: string;
  quantity: DecimalInput;
  unitCost: DecimalInput;
  taxRate?: DecimalInput;
}): CalculatedPurchaseLine {
  const quantity = toDecimal(input.quantity);
  const unitCost = toDecimal(input.unitCost);
  const taxRate = toDecimal(input.taxRate ?? '18');
  const subtotal = roundCurrency(unitCost.mul(quantity));
  const taxAmount = roundCurrency(subtotal.mul(taxRate).div(100));
  const total = roundCurrency(subtotal.add(taxAmount));

  return {
    productId: input.productId,
    description: input.description,
    quantity,
    unitCost,
    taxRate,
    taxAmount,
    total,
    subtotal,
  };
}

export function calculateSaleTotals(lines: CalculatedSaleLine[]): {
  subtotal: Prisma.Decimal;
  discountTotal: Prisma.Decimal;
  itbisTotal: Prisma.Decimal;
  total: Prisma.Decimal;
} {
  const subtotal = sumDecimals(lines.map((line) => line.subtotal));
  const discountTotal = sumDecimals(lines.map((line) => line.discount));
  const itbisTotal = sumDecimals(lines.map((line) => line.taxAmount));
  const total = roundCurrency(subtotal.sub(discountTotal).add(itbisTotal));

  return { subtotal, discountTotal, itbisTotal, total };
}

export function calculatePurchaseTotals(lines: CalculatedPurchaseLine[]): {
  subtotal: Prisma.Decimal;
  itbisTotal: Prisma.Decimal;
  total: Prisma.Decimal;
} {
  const subtotal = sumDecimals(lines.map((line) => line.subtotal));
  const itbisTotal = sumDecimals(lines.map((line) => line.taxAmount));
  const total = roundCurrency(subtotal.add(itbisTotal));

  return { subtotal, itbisTotal, total };
}
