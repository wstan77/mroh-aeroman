import { useMemo } from 'react';

import { useAuthStore } from 'hooks';
import { parseUserToken } from 'utils';

export function useHasPermission(allowedRoles: string[]) {
  const { isLogged, accessToken } = useAuthStore();

  const tokenPayload = useMemo(() => {
    if (!isLogged || !accessToken) {
      return null;
    }

    return parseUserToken(accessToken);
  }, [isLogged, accessToken]);

  const hasPermission = useMemo(() => {
    if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) {
      return false;
    }

    const roles: string[] = tokenPayload?.roles ?? [];

    return roles.some((role) => allowedRoles.includes(role));
  }, [tokenPayload, allowedRoles]);

  return hasPermission;
}

export default useHasPermission;
