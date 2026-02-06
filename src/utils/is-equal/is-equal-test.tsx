import isEqual from './is-equal';

describe('utils/is-equal', () => {
  it('should return true for equal values', () => {
    expect(isEqual(42, 42)).toBe(true);
    expect(isEqual('hello', 'hello')).toBe(true);
    expect(isEqual([1, 2, 3], [1, 2, 3])).toBe(true);
    expect(isEqual({ key: 'value' }, { key: 'value' })).toBe(true);
  });

  it('should return false for different values', () => {
    expect(isEqual(42, 43)).toBe(false);
    expect(isEqual('hello', 'world')).toBe(false);
    expect(isEqual([1, 2, 3], [1, 2])).toBe(false);
    expect(isEqual({ key: 'value' }, { key: 'differentValue' })).toBe(false);
  });

  it('should return false for different types', () => {
    expect(isEqual(42, '42')).toBe(false);
    expect(isEqual('hello', { key: 'value' })).toBe(false);
    expect(isEqual([1, 2, 3], { key: 'value' })).toBe(false);
    expect(isEqual([1, 3], [1, 2])).toBe(false);
    expect(isEqual({ key: 'value' }, [1, 2, 3])).toBe(false);
  });

  it('should return true for null and undefined', () => {
    expect(isEqual(null, null)).toBe(true);
    expect(isEqual(undefined, undefined)).toBe(true);
    expect(isEqual(null, undefined)).toBe(false);
    expect(isEqual(undefined, null)).toBe(false);
    expect(isEqual({}, null)).toBe(false);
  });

  it('should return true for equal maps', () => {
    const map1 = new Map([
      ['key1', 'value1'],
      ['key2', 'value2'],
    ]);

    const map2 = new Map([
      ['key1', 'value1'],
      ['key2', 'value2'],
    ]);

    expect(isEqual(map1, map2)).toBe(true);
  });

  it('should return false for different maps', () => {
    const map1 = new Map([
      ['key1', 'value1'],
      ['key2', 'value2'],
    ]);

    const map2 = new Map([
      ['key1', 'value1'],
      ['key2', 'value3'],
    ]);

    expect(isEqual(map1, map2)).toBe(false);
  });

  it('should return false for different maps sizes', () => {
    const map1 = new Map([
      ['key1', 'value1'],
      ['key2', 'value2'],
    ]);

    const map2 = new Map([
      ['key1', 'value1'],
      ['key2', 'value2'],
      ['key3', 'value3'],
    ]);

    expect(isEqual(map1, map2)).toBe(false);
  });

  it('should return true for equal sets', () => {
    const set1 = new Set(['value1', 'value2']);
    const set2 = new Set(['value1', 'value2']);

    expect(isEqual(set1, set2)).toBe(true);
  });

  it('should return false for different sets', () => {
    const set1 = new Set(['value1', 'value2']);
    const set2 = new Set(['value1', 'value3']);

    expect(isEqual(set1, set2)).toBe(false);
  });

  it('should return false for different sets sizes', () => {
    const set1 = new Set(['value1', 'value2']);
    const set2 = new Set(['value1', 'value2', 'value3']);

    expect(isEqual(set1, set2)).toBe(false);
  });

  it('should return true for equal dates', () => {
    const date1 = new Date('2020-01-01');
    const date2 = new Date('2020-01-01');

    expect(isEqual(date1, date2)).toBe(true);
  });

  it('should return false for different dates', () => {
    const date1 = new Date('2020-01-01');
    const date2 = new Date('2020-01-02');

    expect(isEqual(date1, date2)).toBe(false);
  });

  it('should return true for equal regex', () => {
    const regex1 = /test/;
    const regex2 = /test/;

    expect(isEqual(regex1, regex2)).toBe(true);
  });

  it('should return false for different regex', () => {
    const regex1 = /test/;
    const regex2 = /test2/;

    expect(isEqual(regex1, regex2)).toBe(false);
  });

  it('should return true for equal react elements', () => {
    const element1 = <div>test</div>;
    const element2 = <div>test</div>;

    expect(isEqual(element1, element2)).toBe(true);
  });

  it('should return false for different react elements', () => {
    const element1 = <div>test</div>;
    const element2 = <div>test2</div>;

    expect(isEqual(element1, element2)).toBe(false);
  });
});
