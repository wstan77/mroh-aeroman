import { useMutation } from '@tanstack/react-query';

import { STATUS } from 'constants/http';
import { kyRequest } from 'services';

import type { UseReactMutateOptions, UseReactMutateProps, UseReactMutateResponse } from './use-react-mutate-types';
import type { UseMutationResult } from '@tanstack/react-query';
import type { SearchParamsOption } from 'ky';
import type { KyResponseWithError } from 'services';
import type { ApiError } from 'types';

function useReactMutate<T = unknown, D = unknown>(props?: UseReactMutateProps<T, D>) {
  const mutation = useMutation<UseReactMutateResponse<T>, UseReactMutateResponse<ApiError> & Error, UseReactMutateOptions, D>({
    mutationFn: async (config) => {
      const entries = Object.entries(config?.searchParams || {});
      const headers = config?.headers || {};

      const searchParams = Object.fromEntries(entries.filter(([, value = '']) => value !== '')) as SearchParamsOption;

      try {
        const response = (await kyRequest<T>({ ...config, searchParams, headers })) as UseReactMutateResponse<T>;
        const { status } = response;

        const text = await response.clone().text(); /// use clone to avoid consuming the body

        if (!text || text.trim() === '') {
          // Handle empty response body with 200 status (especially for undo/redo requests)
          response.data = {} as T;
        } else if (status !== STATUS.NO_CONTENT) {
          response.data = await response?.json<T>();
        } else {
          response.data = {} as T;
        }

        response.error = undefined;

        return Promise.resolve(response);
      } catch (error) {
        const { response: errorResponse } = error as KyResponseWithError<T>;
        let errorData: ApiError | null | T = null;

        try {
          if (!errorResponse) {
            throw new Error('No response available');
          }

          errorData = await errorResponse?.json<T>();
        } catch {
          errorData = {
            message: 'An unexpected error occurred',
            status: STATUS.INTERNAL_SERVER_ERROR,
          } as unknown as ApiError;
        }

        const response = {
          data: errorData as ApiError,
          error: error as Error,
        } as UseReactMutateResponse<T>;

        return Promise.reject(response);
      }
    },
    ...props,
  }) as UseMutationResult<UseReactMutateResponse<T>, UseReactMutateResponse<ApiError>, UseReactMutateOptions, D>;

  return {
    ...mutation,
    response: mutation.data,
    hasError: mutation.isError,
    isLoading: mutation.isPending,
  };
}

export default useReactMutate;
