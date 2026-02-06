import { useCallback, useMemo, useRef, useState } from 'react';

import { isCancelledError, useQuery, useQueryClient } from '@tanstack/react-query';

import { kyRequest } from 'services';
import { isEmpty } from 'utils';

import type { UseReactQueryDebouncedRequest, UseReactQueryProps, UseReactQueryResponse } from './use-react-query-types';
import type { QueryKey } from '@tanstack/react-query';
import type { SearchParamsOption } from 'ky';
import type { KyResponseWithError } from 'services';

function useReactQuery<T = unknown, D = unknown>(props: UseReactQueryProps<T, D>) {
  const { url, method = 'get', searchParams, timeout, useDefaultQueryParamStandard, headers, onCancel } = props;

  const queryClient = useQueryClient();

  const debounce = useRef<NodeJS.Timeout | undefined>();

  const [enabled, setEnabled] = useState(true);

  const queryKey: QueryKey = useMemo(() => {
    if (isEmpty(url)) {
      return [method, 'default'];
    }

    if (isEmpty(searchParams)) {
      return [method, url];
    }

    return [method, url, searchParams];
  }, [url, method, searchParams]);

  const params = useMemo(() => {
    const internal = { ...searchParams };

    /**
     * Currently the Tanstack Table API uses `pageIndex` for pagination but our API uses `page`.
     * So. we need to convert `pageIndex` to `page` before sending the request.
     */
    if (internal?.pageIndex !== undefined) {
      internal.page = internal.pageIndex;
      internal.pageIndex = undefined;
    }

    const entries = Object.entries(internal);

    if (useDefaultQueryParamStandard) {
      const urlSearchParams = new URLSearchParams();

      for (const [key, value] of entries) {
        if (Array.isArray(value)) {
          for (const v of value) {
            urlSearchParams.append(key, String(v));
          }
        } else {
          urlSearchParams.append(key, String(value));
        }
      }

      return urlSearchParams;
    }

    return Object.fromEntries(entries.filter(([, value = '']) => value !== '')) as SearchParamsOption;
  }, [searchParams, useDefaultQueryParamStandard]);

  const query = useQuery({
    enabled,
    queryKey,
    queryFn: async ({ signal }) => {
      try {
        const response = (await kyRequest<T>({
          ...props,
          searchParams: params,
          signal,
          timeout,
          headers,
        })) as UseReactQueryResponse<T>;

        response.data = await response.json<T>();
        response.error = undefined;

        return response;
      } catch (error) {
        const err = error as Error;
        const isAbort = (err && 'name' in err && err.name === 'AbortError') || isCancelledError(error);
        const isTimeoutUsingNameError = err && 'name' in err && err.name === 'TimeoutError';
        const isTimeout = isTimeoutUsingNameError || (err && 'message' in err && /timeout/i.test(String(err.message)));

        if (isAbort || isTimeout) {
          onCancel?.();
        }

        const response = {
          data: undefined,
          error: error as Error,
        } as UseReactQueryResponse<T>;

        return response;
      }
    },
    ...props,
  });

  const cancel = useCallback(() => {
    queryClient.cancelQueries({ queryKey });
  }, [queryClient, queryKey]);

  const invalidate = useCallback(() => {
    queryClient.invalidateQueries({ queryKey });
  }, [queryClient, queryKey]);

  const remove = useCallback(() => {
    queryClient.removeQueries({ queryKey });
  }, [queryClient, queryKey]);

  const reset = useCallback(() => {
    queryClient.resetQueries({ queryKey });
  }, [queryClient, queryKey]);

  const stopAutoRefresh = useCallback((callback?: () => void) => {
    setEnabled(false);
    callback?.();
  }, []);

  const resumeAutoRefresh = useCallback((callback?: () => void) => {
    setEnabled(true);
    callback?.();
  }, []);

  const { refetch } = query;

  const debouncedRequest = useCallback(
    (args: UseReactQueryDebouncedRequest) => {
      const { time, listener } = args;

      setEnabled(false);

      if (debounce.current) {
        clearTimeout(debounce.current);
        debounce.current = undefined;
      }

      debounce.current = setTimeout(() => {
        if (debounce.current && listener) {
          refetch();
        }
      }, time);
    },
    [refetch],
  );

  return {
    ...query,
    error: query.error as KyResponseWithError<T>,
    response: query.data,
    hasError: query.isError,
    queryClient,
    queryKey,
    refetch,
    cancel,
    remove,
    reset,
    invalidate,
    debouncedRequest,
    query: refetch,
    resumeAutoRefresh,
    stopAutoRefresh,
  };
}

export default useReactQuery;
