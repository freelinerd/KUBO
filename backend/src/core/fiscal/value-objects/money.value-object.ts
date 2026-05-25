const DECIMAL_SCALE = 100;
const MULTIPLIER_SCALE = 10_000n;

export class InvalidMoneyError extends Error {
  constructor(reason: string) {
    super(`Invalid money amount: ${reason}`);
    this.name = 'InvalidMoneyError';
  }
}

export class MoneyValueObject {
  private constructor(private readonly centsValue: bigint) {}

  static zero(): MoneyValueObject {
    return new MoneyValueObject(0n);
  }

  static fromCents(cents: bigint | number): MoneyValueObject {
    const normalized = typeof cents === 'bigint' ? cents : BigInt(cents);

    return new MoneyValueObject(normalized);
  }

  static fromDecimal(amount: string | number): MoneyValueObject {
    const normalized = String(amount).trim();

    if (!/^-?\d+(\.\d{1,2})?$/.test(normalized)) {
      throw new InvalidMoneyError('amount must have at most 2 decimal places');
    }

    const sign = normalized.startsWith('-') ? -1n : 1n;
    const absolute = normalized.replace('-', '');
    const [units = '0', decimals = ''] = absolute.split('.');
    const paddedDecimals = decimals.padEnd(2, '0');
    const cents = BigInt(units) * BigInt(DECIMAL_SCALE) + BigInt(paddedDecimals);

    return new MoneyValueObject(cents * sign);
  }

  get cents(): bigint {
    return this.centsValue;
  }

  add(other: MoneyValueObject): MoneyValueObject {
    return new MoneyValueObject(this.centsValue + other.centsValue);
  }

  subtract(other: MoneyValueObject): MoneyValueObject {
    return new MoneyValueObject(this.centsValue - other.centsValue);
  }

  multiplyBy(quantity: string | number): MoneyValueObject {
    const scaledQuantity = MoneyValueObject.parseScaledDecimal(quantity, 4);
    const result = MoneyValueObject.roundDiv(
      this.centsValue * scaledQuantity,
      MULTIPLIER_SCALE,
    );

    return new MoneyValueObject(result);
  }

  isNegative(): boolean {
    return this.centsValue < 0n;
  }

  isZero(): boolean {
    return this.centsValue === 0n;
  }

  equals(other: MoneyValueObject): boolean {
    return this.centsValue === other.centsValue;
  }

  toDecimalString(): string {
    const sign = this.centsValue < 0n ? '-' : '';
    const absolute = this.centsValue < 0n ? -this.centsValue : this.centsValue;
    const units = absolute / BigInt(DECIMAL_SCALE);
    const cents = absolute % BigInt(DECIMAL_SCALE);

    return `${sign}${units.toString()}.${cents.toString().padStart(2, '0')}`;
  }

  toNumber(): number {
    return Number(this.toDecimalString());
  }

  toString(): string {
    return this.toDecimalString();
  }

  toJSON(): string {
    return this.toDecimalString();
  }

  private static parseScaledDecimal(value: string | number, scale: number): bigint {
    const normalized = String(value).trim();

    if (!new RegExp(`^-?\\d+(\\.\\d{1,${scale}})?$`).test(normalized)) {
      throw new InvalidMoneyError(`value must have at most ${scale} decimals`);
    }

    const sign = normalized.startsWith('-') ? -1n : 1n;
    const absolute = normalized.replace('-', '');
    const [units = '0', decimals = ''] = absolute.split('.');
    const paddedDecimals = decimals.padEnd(scale, '0');

    return (
      (BigInt(units) * 10n ** BigInt(scale) + BigInt(paddedDecimals)) * sign
    );
  }

  private static roundDiv(numerator: bigint, denominator: bigint): bigint {
    const quotient = numerator / denominator;
    const remainder = numerator % denominator;
    const absoluteRemainder = remainder < 0n ? -remainder : remainder;

    if (absoluteRemainder * 2n < denominator) {
      return quotient;
    }

    return numerator >= 0n ? quotient + 1n : quotient - 1n;
  }
}
