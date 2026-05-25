import { Prisma } from '@prisma/client';

export type DecimalInput = Prisma.Decimal | string | number | bigint;

export function toDecimal(value: DecimalInput): Prisma.Decimal {
  return new Prisma.Decimal(value.toString());
}

export function decimalZero(): Prisma.Decimal {
  return new Prisma.Decimal(0);
}

export function roundCurrency(value: Prisma.Decimal): Prisma.Decimal {
  return new Prisma.Decimal(value.toFixed(2));
}

export function sumDecimals(values: Prisma.Decimal[]): Prisma.Decimal {
  return values.reduce((total, value) => total.add(value), decimalZero());
}
