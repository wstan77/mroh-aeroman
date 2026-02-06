import { useShallow } from 'zustand/shallow';

import { authStore as AuthStore, revisionsStore as RevisionsStore, systemStore as SystemStore } from 'store';

export function useAuthStore() {
  return AuthStore(useShallow((state) => state));
}

export function useSystemStore() {
  return SystemStore(useShallow((state) => state));
}

export function useRevisionsStore() {
  return RevisionsStore(useShallow((state) => state));
}
