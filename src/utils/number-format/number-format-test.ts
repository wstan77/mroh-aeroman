import { numberFormat } from './number-format';

describe('utils/numberFormat', () => {
  it('should format a number as currency with default options', () => {
    const result = numberFormat({ value: 12_345.67 });

    expect(result).toBe('$12,345.67');
  });

  it('should format a number as currency with custom options', () => {
    const result = numberFormat({ value: 12_345.67, style: 'currency', currency: 'EUR', locale: 'de-DE' });

    expect(result).toBe('12.345,67 €');
  });

  it('should format a number as decimal with default options', () => {
    const result = numberFormat({ value: 12_345.67, style: 'decimal' });

    expect(result).toBe('12,345.67');
  });

  it('should format a number as percent with default options', () => {
    const result = numberFormat({ value: 0.75, style: 'percent' });

    expect(result).toBe('75%');
  });

  it('should format a number as percent with custom options', () => {
    const result = numberFormat({ value: 0.75, style: 'percent', locale: 'es-ES' });

    expect(result).toBe('75 %');
  });

  it('should format a non-numeric value as 0', () => {
    const result = numberFormat({ value: 'abc' });

    expect(result).toBe('$0.00');
  });
});
