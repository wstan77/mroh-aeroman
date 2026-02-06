import restResolver, { DEFAULT_BASE } from './rest-resolver';

describe('utils/restResolver', () => {
  const BASE = [DEFAULT_BASE];

  it('should return the correct endpoint URL', () => {
    const path = 'posts';
    const expectedEndpoint = [...BASE, path].filter(Boolean).join('/');

    expect(restResolver(path)).toBe(expectedEndpoint);
  });

  it('should remove consecutive slashes in the endpoint URL', () => {
    const path = 'posts//1';
    const expectedEndpoint = [...BASE, 'posts/1'].filter(Boolean).join('/');

    expect(restResolver(path)).toBe(expectedEndpoint);
  });

  it('should handle empty path', () => {
    const path = '';
    const expectedEndpoint = [...BASE].filter(Boolean).join('/');

    expect(restResolver(path)).toBe(expectedEndpoint);
  });
});
