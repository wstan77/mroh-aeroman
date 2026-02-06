import omit from './omit';

describe('utils/omit', () => {
  it('should omit a single key from the object', () => {
    const obj = { a: 1, b: 2, c: 3 };
    const result = omit(obj, ['b']);

    expect(result).toEqual({ a: 1, c: 3 });
  });

  it('should omit multiple keys from the object', () => {
    const obj = { a: 1, b: 2, c: 3, d: 4 };
    const result = omit(obj, ['b', 'd']);

    expect(result).toEqual({ a: 1, c: 3 });
  });

  it('should return the same object if no keys are omitted', () => {
    const obj = { a: 1, b: 2, c: 3 };
    const result = omit(obj, []);

    expect(result).toEqual(obj);
  });

  it('should return an empty object if all keys are omitted', () => {
    const obj = { a: 1, b: 2 };
    const result = omit(obj, ['a', 'b']);

    expect(result).toEqual({});
  });

  it('should not modify the original object', () => {
    const obj = { a: 1, b: 2, c: 3 };
    const result = omit(obj, ['b']);

    expect(obj).toEqual({ a: 1, b: 2, c: 3 });
    expect(result).toEqual({ a: 1, c: 3 });
  });
});
