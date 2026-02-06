import dayjs from 'dayjs';
import { create } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';

import { LOCAL_STORAGE } from 'constants/default';
import { broadcaster } from 'services';
import { storage } from 'services/storage/storage';
import { parseJWT } from 'utils';

import type { AuthenticationResult } from '@azure/msal-browser';
import type { AccessTokenPayload } from 'types/msal';
import type { LogoutEvent, LogoutReason } from 'types/stream';

const { DEV } = process.env;

type Expiration = {
  accessToken: number;
};

type Time = {
  serverTime: number;
  clientTime: number;
  timeOffset: number;
  expiration: Expiration;
};

type Store = Partial<AuthenticationResult> & {
  isLogged: boolean;
  time?: Time;
};

export type AuthStore = Store & {
  setLogin: (data: AuthenticationResult) => void;
  setLogout: (reason: LogoutReason) => void;
};

function validateLogin(data: AuthenticationResult) {
  const { accessToken } = data;

  try {
    const access = accessToken ? parseJWT<AccessTokenPayload>(accessToken)?.payload : undefined;

    const clientTime = dayjs().unix();
    const serverTime = access?.iat || 0;

    const store = {
      ...data,
      isLogged: Boolean(access) && serverTime > 0,
      time: {
        clientTime,
        serverTime,
        timeOffset: clientTime - serverTime,
        expiration: {
          accessToken: access?.exp || 0,
        },
      },
    } as Partial<Store>;

    return store;
  } catch {
    return {
      isLogged: false,
    };
  }
}

export const initialAuthStore: Store = {
  accessToken: '',
  isLogged: false,
  time: {} as Time,
};

export const authStore = create<AuthStore>()(
  devtools(
    persist(
      (set) => {
        return {
          ...initialAuthStore,
          setLogin: (data) => {
            storage.refreshLastActivity();
            set(validateLogin(data), false, 'setLogin');
            broadcaster.send({ type: 'login' });
          },
          setLogout: (reason: LogoutReason) => {
            set(initialAuthStore, false, 'setLogout');

            if (broadcaster.isLeader()) {
              storage.clear();

              const evt: LogoutEvent = {
                type: 'logout',
                reason,
              };

              broadcaster.send(evt);
            }
          },
        };
      },
      {
        name: LOCAL_STORAGE.AUTH,
        storage: createJSONStorage(() => localStorage),
      },
    ),
    {
      name: 'auth',
      enabled: String(DEV) === 'true',
    },
  ),
);
