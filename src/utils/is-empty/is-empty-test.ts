import isEmpty from './is-empty';

describe('utils/isEmpty', () => {
  it('should return true for undefined', () => {
    expect(isEmpty(undefined)).toBe(true);
  });

  it('should return true for null', () => {
    expect(isEmpty(null)).toBe(true);
  });

  it('should return true for zero', () => {
    expect(isEmpty(0)).toBe(true);
  });

  it('should return true for a NaN', () => {
    expect(isEmpty(Number.NaN)).toBe(true);
  });

  it('should return true for an empty object', () => {
    expect(isEmpty({})).toBe(true);
  });

  it('should return false for a non-empty object', () => {
    expect(isEmpty({ key: 'value' })).toBe(false);
  });

  it('should return true for an empty array', () => {
    expect(isEmpty([])).toBe(true);
  });

  it('should return false for a non-empty array', () => {
    expect(isEmpty(['1'])).toBe(false);
  });

  it('should return true for an empty string', () => {
    expect(isEmpty('')).toBe(true);
  });

  it('should return true for an empty string with white spaces', () => {
    expect(isEmpty('  ')).toBe(true);
  });

  it('should return false for a non-empty string', () => {
    expect(isEmpty('Hello, world!')).toBe(false);
  });

  it('should return false for a number', () => {
    expect(isEmpty(42)).toBe(false);
  });

  it('should return false for a boolean', () => {
    expect(isEmpty(true)).toBe(false);
  });
});
