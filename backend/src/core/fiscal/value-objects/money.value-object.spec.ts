import { MoneyValueObject } from './money.value-object';

describe('MoneyValueObject', () => {
  it('keeps currency math in cents', () => {
    const subtotal = MoneyValueObject.fromDecimal('100.00');
    const itbis = MoneyValueObject.fromDecimal('18.00');

    expect(subtotal.add(itbis).toDecimalString()).toBe('118.00');
  });

  it('rounds decimal multiplication without floating point drift', () => {
    const amount = MoneyValueObject.fromDecimal('10.00');

    expect(amount.multiplyBy('1.1825').toDecimalString()).toBe('11.83');
  });
});
