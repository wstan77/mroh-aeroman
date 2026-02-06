import type { UseMutationOptions } from '@tanstack/react-query';
import type { KyResponse, Options } from 'ky';
import type { ApiError } from 'types';

export type UseReactMutateResponse<T> = KyResponse &
  (
    | {
        data: T;
        error: undefined;
      }
    | {
        data: ApiError | undefined;
        error: Error;
      }
  );

export type UseReactMutateOptions = Options & {
  url: string;
  headers?: Record<string, string>;
};

export type UseReactMutateProps<T, D> = UseMutationOptions<UseReactMutateResponse<T>, Error, UseReactMutateOptions, D>;
