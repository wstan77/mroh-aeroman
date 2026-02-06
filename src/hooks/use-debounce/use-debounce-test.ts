import { act, renderHook } from '@testing-library/react';
import { vi } from 'vitest';

import useDebounce from './use-debounce';

describe('useDebounce', () => {
  it('should call the debounced function after the specified delay', async () => {
    const fn = vi.fn();
    const { result } = renderHook(() => useDebounce(fn, 100));

    act(() => {
      result.current('test');
    });

    expect(fn).not.toHaveBeenCalled();

    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(fn).toHaveBeenCalledWith('test');
  });

  it('should not call the debounced function immediately', async () => {
    const fn = vi.fn();
    const { result } = renderHook(() => useDebounce(fn, 100));

    act(() => {
      result.current('test');
    });

    expect(fn).not.toHaveBeenCalled();

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(fn).not.toHaveBeenCalled();
  });

  it('should call the debounced function only once when invoked multiple times within the delay period', async () => {
    const fn = vi.fn();
    const { result } = renderHook(() => useDebounce(fn, 100));

    act(() => {
      result.current('test1');
      result.current('test2');
      result.current('test3');
    });

    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('test3');
  });

  it('should clear the timeout when the component is unmounted', async () => {
    const fn = vi.fn();
    const { result, unmount } = renderHook(() => useDebounce(fn, 100));

    act(() => {
      result.current('test');
    });

    unmount();

    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(fn).not.toHaveBeenCalled();
  });
});
