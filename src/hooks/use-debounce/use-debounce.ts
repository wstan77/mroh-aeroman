import { useEffect, useMemo } from 'react';

import { debounce } from 'utils';

function useDebounce<A = unknown, R = void>(fn: (args: A) => R, ms: number): (args: A) => Promise<R> {
  const [debouncedFun, teardown] = useMemo(() => debounce(fn, ms), [fn, ms]);

  useEffect(() => () => teardown(), [teardown]);

  return debouncedFun;
}

export default useDebounce;
