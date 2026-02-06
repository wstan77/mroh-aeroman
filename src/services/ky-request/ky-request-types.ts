import type { Input, HTTPError as KyE, KyInstance as KyI, KyResponse, Options, ResponsePromise } from 'ky';
import type { ApiError } from 'types/api';

export type KyResponseWithData<TData = unknown> = KyResponse<TData> & {
  data?: TData;
};

export type KyResponseWithError<TData = unknown> = KyE<TData> & {
  response: KyResponse<ApiError>;
};

export type KySettledCallback<TData = unknown> =
  | {
      error: undefined;
      response: KyResponseWithData<TData>;
    }
  | {
      error: KyResponseWithError<TData>;
      response: undefined;
    };

export type KyCallbacks<TData = unknown> = {
  onQuery?: (request: Request) => void;
  onError?: (error: KyResponseWithError<TData>) => void;
  onSettled?: (data: KySettledCallback<TData>) => void;
  onSuccess?: (response: KyResponseWithData<TData>) => void;
};

export type KyRequestProps<TData = unknown> = Options<TData> & {
  url: Input;
  skipAuth?: boolean;
};

export type KyRequestResponse<TData = unknown> = ResponsePromise<TData> & {
  data: TData;
};

export interface KyInstance extends KyI {
  <T>(url: Input, options?: Options): KyRequestResponse<T>;
}

declare module 'ky' {
  interface Options<TData = unknown> extends KyCallbacks<TData> {}
  interface NormalizedOptions<TData = unknown> extends KyCallbacks<TData> {}
}
