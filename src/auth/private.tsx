import { Navigate, useLocation } from 'react-router-dom';

import { ROUTES } from 'constants/routes';
import { useAuthStore } from 'hooks';
import { Layout } from 'layout';
import { menuStore } from 'store';

function PrivateRoute() {
  const { isLogged } = useAuthStore();
  const { setShouldHideMenu, shouldHideMenu } = menuStore();

  const location = useLocation();

  const isDynamicRoute = location.pathname.includes('dynamic-view');

  if (!isDynamicRoute && shouldHideMenu) {
    setShouldHideMenu(false);
  }

  return isLogged ? <Layout /> : <Navigate to={ROUTES.LOGIN} />;
}

export default PrivateRoute;
