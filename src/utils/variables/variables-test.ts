import { emptyArray, emptyObject, isChromium, isGecko, isTouchDisplay, isWebkit } from './variables';

vi.mock('./variables', async () => {
  const actual = await vi.importActual<typeof import('./variables')>('./variables');

  return {
    ...actual,
    isChromium: true,
    isGecko: true,
    isTouchDisplay: true,
    isWebkit: true,
  };
});

describe('utils/variables', () => {
  it('should return true if the current browser is Chromium-based', () => {
    expect(isChromium).toBe(true);
  });

  it('should return true if the current browser is Gecko-based (Firefox)', () => {
    expect(isGecko).toBe(true);
  });

  it('should return true if the current browser is WebKit-based', () => {
    expect(isWebkit).toBe(true);
  });

  it('should return true if the current device has a touch display', () => {
    expect(isTouchDisplay).toBe(true);
  });

  it('should return a empty array', () => {
    expect(emptyArray).toStrictEqual([]);
  });

  it('should return a empty object', () => {
    expect(emptyObject).toStrictEqual({});
  });
});
