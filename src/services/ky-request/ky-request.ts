import dayjs from 'dayjs';
import ky from 'ky';

import { HEADER, STATUS } from 'constants/http';
import { msalRefreshRequest } from 'providers/msal-browser';
import { authStore, systemStore } from 'store';
import { restResolver } from 'utils';

import type { KyRequestProps, KyResponseWithData } from './ky-request-types';
import type { KyRequest, NormalizedOptions } from 'ky';
import type { ApiError } from 'types/api';

const { setLogout } = authStore.getState();
const { setActivity } = systemStore.getState();

export const kyInstance = ky.create({
  retry: {
    statusCodes: [
      STATUS.BAD_GATEWAY,
      STATUS.GATEWAY_TIMEOUT,
      STATUS.INTERNAL_SERVER_ERROR,
      STATUS.PAYLOAD_TOO_LARGE,
      STATUS.REQUEST_TIMEOUT,
      STATUS.SERVICE_UNAVAILABLE,
      STATUS.TOO_MANY_REQUESTS,
      STATUS.UNAUTHORIZED,
    ],
    limit: 2,
  },
  headers: HEADER.CONTENT_TYPE.APPLICATION.JSON,
});

async function kyRequest<TData = unknown>(props: KyRequestProps<TData>) {
  const { url, timeout, headers, skipAuth, ...restOfProps } = props;

  const isExternaUrl = url?.toString()?.startsWith('http');

  const options = {
    ...restOfProps,
    timeout,
    headers,
    skipAuth,
  } as NormalizedOptions & { skipAuth?: boolean };

  const internalInstance = kyInstance.extend({
    prefixUrl: isExternaUrl ? undefined : restResolver('/'),
    hooks: {
      beforeRequest: [
        async (request: KyRequest<TData>, options: NormalizedOptions<TData> & { skipAuth?: boolean }) => {
          if (options.skipAuth) {
            options?.onQuery?.(request);

            return request;
          }

          const { accessToken, time } = authStore.getState();

          if (accessToken) {
            const { expiration, timeOffset = 0 } = time || {};
            const clientTime = dayjs().unix();

            if (expiration?.accessToken && clientTime - timeOffset >= expiration?.accessToken) {
              const { auth } = await msalRefreshRequest();

              if (auth) {
                request.headers.set('Authorization', `Bearer ${auth.accessToken}`);
              }
            } else {
              request.headers.set('Authorization', `Bearer ${accessToken}`);
            }
          }

          options?.onQuery?.(request);

          return request;
        },
      ],
      afterResponse: [
        async (request: KyRequest<TData>, options: NormalizedOptions<TData>, response: KyResponseWithData<TData>) => {
          const { onSettled, onError, onSuccess } = options;

          if (response.status === STATUS.UNAUTHORIZED) {
            try {
              const { auth } = await msalRefreshRequest();

              if (auth) {
                request.headers.set('Authorization', `Bearer ${auth.accessToken}`);

                return internalInstance<TData>(request);
              }

              setLogout('error');
            } catch {
              setLogout('error');
            }
          } else {
            try {
              response.data = await response.json();

              if (response.ok) {
                onSuccess?.(response);
                onSettled?.({ response, error: undefined });
                setActivity(request.url.toString());
              } else {
                const error = {
                  ...new Error(response.statusText),
                  response: response as KyResponseWithData<ApiError>,
                  options: options as NormalizedOptions,
                  request,
                };

                onError?.(error);
                onSettled?.({ error, response: undefined });
              }
            } catch (_error) {
              const error = {
                ...(_error as Error),
                response: response as KyResponseWithData<ApiError>,
                options: options as NormalizedOptions,
                request,
              };

              onError?.(error);
              onSettled?.({ error, response: undefined });
            }
          }
        },
      ],
    },
  });

  return internalInstance<TData>(url, options);
}

export default kyRequest;
