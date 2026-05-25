const LEGACY_NCF_SEQUENCE_LENGTH = 8;
const ELECTRONIC_NCF_SEQUENCE_LENGTH = 10;

export const LEGACY_NCF_TYPES = ['B01', 'B02', 'B04', 'B14', 'B15'] as const;
export const ELECTRONIC_NCF_TYPES = ['E31', 'E32', 'E34', 'E44', 'E45'] as const;

export type LegacyNcfType = (typeof LEGACY_NCF_TYPES)[number];
export type ElectronicNcfType = (typeof ELECTRONIC_NCF_TYPES)[number];
export type NcfDocumentType = LegacyNcfType | ElectronicNcfType;

export class InvalidNcfError extends Error {
  constructor(input: string, reason: string) {
    super(`Invalid NCF "${input}": ${reason}`);
    this.name = 'InvalidNcfError';
  }
}

export class NcfValueObject {
  private constructor(
    private readonly normalizedValue: string,
    private readonly normalizedDocumentType: NcfDocumentType,
  ) {}

  static create(input: string): NcfValueObject {
    const normalized = NcfValueObject.normalize(input);

    if (!NcfValueObject.hasValidFormat(normalized)) {
      throw new InvalidNcfError(
        input,
        'NCF must match Bxx plus 8 digits or Exx plus 10 digits',
      );
    }

    const documentType = NcfValueObject.extractDocumentType(normalized);

    if (!NcfValueObject.isSupportedDocumentType(documentType)) {
      throw new InvalidNcfError(input, `unsupported document type ${documentType}`);
    }

    return new NcfValueObject(normalized, documentType);
  }

  static isValid(input: string): boolean {
    const normalized = NcfValueObject.normalize(input);

    return (
      NcfValueObject.hasValidFormat(normalized) &&
      NcfValueObject.isSupportedDocumentType(
        NcfValueObject.extractDocumentType(normalized),
      )
    );
  }

  static normalize(input: string): string {
    return input.replace(/[\s-]/g, '').toUpperCase();
  }

  get value(): string {
    return this.normalizedValue;
  }

  get documentType(): NcfDocumentType {
    return this.normalizedDocumentType;
  }

  get series(): 'B' | 'E' {
    return this.normalizedValue.charAt(0) as 'B' | 'E';
  }

  get sequence(): string {
    return this.normalizedValue.slice(3);
  }

  get isElectronic(): boolean {
    return this.series === 'E';
  }

  equals(other: NcfValueObject): boolean {
    return this.normalizedValue === other.normalizedValue;
  }

  toString(): string {
    return this.normalizedValue;
  }

  toJSON(): string {
    return this.normalizedValue;
  }

  private static hasValidFormat(normalized: string): boolean {
    if (/^B\d{10}$/.test(normalized)) {
      return normalized.slice(3).length === LEGACY_NCF_SEQUENCE_LENGTH;
    }

    if (/^E\d{12}$/.test(normalized)) {
      return normalized.slice(3).length === ELECTRONIC_NCF_SEQUENCE_LENGTH;
    }

    return false;
  }

  private static extractDocumentType(normalized: string): string {
    return normalized.slice(0, 3);
  }

  private static isSupportedDocumentType(
    documentType: string,
  ): documentType is NcfDocumentType {
    // This checks local structure only; DGII authorization/status is external.
    return (
      (LEGACY_NCF_TYPES as readonly string[]).includes(documentType) ||
      (ELECTRONIC_NCF_TYPES as readonly string[]).includes(documentType)
    );
  }
}
