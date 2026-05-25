const RNC_LENGTH = 9;
const RNC_CHECK_DIGIT_WEIGHTS: readonly number[] = [7, 9, 8, 6, 5, 4, 3, 2];

export class InvalidRncError extends Error {
  constructor(input: string, reason: string) {
    super(`Invalid RNC "${input}": ${reason}`);
    this.name = 'InvalidRncError';
  }
}

export class RncValueObject {
  private constructor(private readonly normalizedValue: string) {}

  static create(input: string): RncValueObject {
    const normalized = RncValueObject.normalize(input);

    if (!RncValueObject.hasValidFormat(normalized)) {
      throw new InvalidRncError(input, 'RNC must contain exactly 9 digits');
    }

    if (!RncValueObject.hasValidCheckDigit(normalized)) {
      throw new InvalidRncError(input, 'RNC check digit is invalid');
    }

    return new RncValueObject(normalized);
  }

  static isValid(input: string): boolean {
    const normalized = RncValueObject.normalize(input);

    return (
      RncValueObject.hasValidFormat(normalized) &&
      RncValueObject.hasValidCheckDigit(normalized)
    );
  }

  static normalize(input: string): string {
    return input.replace(/\D/g, '');
  }

  get value(): string {
    return this.normalizedValue;
  }

  equals(other: RncValueObject): boolean {
    return this.normalizedValue === other.normalizedValue;
  }

  toString(): string {
    return this.normalizedValue;
  }

  toJSON(): string {
    return this.normalizedValue;
  }

  private static hasValidFormat(normalized: string): boolean {
    return normalized.length === RNC_LENGTH && /^\d+$/.test(normalized);
  }

  private static hasValidCheckDigit(normalized: string): boolean {
    const expectedCheckDigit = RncValueObject.calculateCheckDigit(normalized);
    const actualCheckDigit = RncValueObject.toDigit(normalized.charAt(8));

    return expectedCheckDigit === actualCheckDigit;
  }

  private static calculateCheckDigit(normalized: string): number {
    const sum = RNC_CHECK_DIGIT_WEIGHTS.reduce((total, weight, index) => {
      return total + RncValueObject.toDigit(normalized.charAt(index)) * weight;
    }, 0);

    const remainder = sum % 11;
    const checkDigit = 11 - remainder;

    // DGII local RNC validation uses modulo 11 over the first 8 digits.
    // Registry existence and taxpayer status must still be checked against DGII.
    if (checkDigit === 10) {
      return 1;
    }

    if (checkDigit === 11) {
      return 2;
    }

    return checkDigit;
  }

  private static toDigit(value: string): number {
    return Number.parseInt(value, 10);
  }
}
