import { NcfValueObject } from './ncf.value-object';

describe('NcfValueObject', () => {
  it('accepts legacy fiscal receipt numbers', () => {
    const ncf = NcfValueObject.create('B0100000001');

    expect(ncf.documentType).toBe('B01');
    expect(ncf.sequence).toBe('00000001');
    expect(ncf.isElectronic).toBe(false);
  });

  it('accepts electronic fiscal receipt numbers', () => {
    const ncf = NcfValueObject.create('E310000000001');

    expect(ncf.documentType).toBe('E31');
    expect(ncf.sequence).toBe('0000000001');
    expect(ncf.isElectronic).toBe(true);
  });
});
