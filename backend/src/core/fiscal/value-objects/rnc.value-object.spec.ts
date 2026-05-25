import { RncValueObject } from './rnc.value-object';

describe('RncValueObject', () => {
  it('normalizes and accepts a valid RNC check digit', () => {
    const rnc = RncValueObject.create('101-00112-7');

    expect(rnc.value).toBe('101001127');
  });

  it('rejects an invalid RNC check digit', () => {
    expect(() => RncValueObject.create('101001122')).toThrow('check digit');
  });
});
