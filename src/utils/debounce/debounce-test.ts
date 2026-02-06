import { describe, expect, it, vi } from 'vitest';

import debounce from './debounce';

describe('debounce', () => {
  it('should call the debounced function after the specified delay', async () => {
    const fn = vi.fn();
    const [debouncedFunc] = debounce(fn, 100);

    debouncedFunc('test');
    expect(fn).not.toHaveBeenCalled();

    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(fn).toHaveBeenCalledWith('test');
  });

  it('should not call the debounced function immediately', async () => {
    const fn = vi.fn();
    const [debouncedFunc] = debounce(fn, 100);

    debouncedFunc('test');
    expect(fn).not.toHaveBeenCalled();

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(fn).not.toHaveBeenCalled();
  });

  it('should call the debounced function only once when invoked multiple times within the delay period', async () => {
    const fn = vi.fn();
    const [debouncedFunc] = debounce(fn, 100);

    debouncedFunc('test1');
    debouncedFunc('test2');
    debouncedFunc('test3');

    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('test3');
  });

  it('should clear the timeout when teardown is called', async () => {
    const fn = vi.fn();
    const [debouncedFunc, teardown] = debounce(fn, 100);

    debouncedFunc('test');
    teardown();

    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(fn).not.toHaveBeenCalled();
  });
});
