import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

import { storage } from 'services/storage/storage';

const { DEV } = process.env;

type Activity = {
  lastApiRequestTime: number;
  activityId: string;
};

type Store = {
  activity: Activity;
};

export type SystemStore = Store & {
  setActivity: (id: string) => void;
  setSystemStore: (store: Store) => void;
  resetActivity: () => void;
  resetSystemStore: () => void;
};

export const initialSystemStore: Store = {
  activity: {} as Activity,
};

export const systemStore = create<SystemStore>()(
  devtools(
    (set) => {
      return {
        ...initialSystemStore,
        setActivity: (id) => {
          const currentTime = storage.refreshLastActivity();

          set(
            {
              activity: {
                lastApiRequestTime: currentTime,
                activityId: id,
              },
            },
            false,
            'setActivity',
          );
        },
        setSystemStore: (store) => {
          set(store, false, 'setSystemStore');
        },
        resetActivity: () => {
          set({ activity: initialSystemStore.activity }, false, 'resetActivity');
        },
        resetSystemStore: () => {
          set(initialSystemStore, false, 'resetSystemStore');
        },
      };
    },
    {
      name: 'system',
      enabled: String(DEV) === 'true',
    },
  ),
);
