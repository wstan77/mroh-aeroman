import type { QueryKey, UseQueryOptions } from '@tanstack/react-query';
import type { KyResponse, Options } from 'ky';

export type UseReactQueryResponse<T> = KyResponse &
  (
    | {
        data: T;
        error: undefined;
      }
    | {
        data: undefined;
        error: Error;
      }
  );

export type UseReactQueryDebouncedRequest = {
  time: number;
  listener?: unknown;
};

export type UseReactQueryOptions<T> = Omit<Options<T>, 'searchParams'> & {
  url: string;
  searchParams?: Record<string, unknown>;
};

export type UseReactQueryProps<T, D> = Omit<UseQueryOptions<UseReactQueryResponse<T>, D>, 'queryKey'> & {
  queryKey?: QueryKey;
  timeout?: number;
  useDefaultQueryParamStandard?: boolean;
  headers?: Record<string, string>;
  onCancel?: () => void;
} & UseReactQueryOptions<T>;
