import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

const { DEV } = process.env;

type MenuStore = {
  shouldHideMenu: boolean;
  setShouldHideMenu: (shouldHide: boolean) => void;
  resetShouldHideMenu: () => void;
};

export const initialMenuStore: Pick<MenuStore, 'shouldHideMenu'> = {
  shouldHideMenu: false,
};

export const menuStore = create<MenuStore>()(
  devtools(
    persist(
      (set) => ({
        ...initialMenuStore,
        setShouldHideMenu: (shouldHide) => {
          set({ shouldHideMenu: shouldHide }, false, 'setShouldHideMenu');
        },
        resetShouldHideMenu: () => {
          set({ shouldHideMenu: false }, false, 'resetShouldHideMenu');
        },
      }),
      {
        name: 'menu-storage',
        partialize: (state) => ({
          shouldHideMenu: state.shouldHideMenu,
        }),
      },
    ),
    {
      name: 'menu',
      enabled: String(DEV) === 'true',
    },
  ),
);
