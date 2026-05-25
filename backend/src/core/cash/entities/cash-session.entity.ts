import type { MoneyValueObject } from '../../fiscal/value-objects/money.value-object';

export type CashClosureKind = 'X' | 'Z';

export class CashSessionEntity {
  static calculateDifference(
    expectedCash: MoneyValueObject,
    countedCash: MoneyValueObject,
  ): MoneyValueObject {
    return countedCash.subtract(expectedCash);
  }

  static shouldFinalizeSession(closureKind: CashClosureKind): boolean {
    // X is an operational snapshot for supervisors during the shift.
    // Z is the definitive fiscal close and must freeze the cash session.
    return closureKind === 'Z';
  }
}
