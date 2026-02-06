import { useState } from 'react';

import { AppShell } from '@mantine/core';
import { Outlet } from 'react-router-dom';

import { LogoutModal } from 'layout';
import { menuStore } from 'store';

import LayoutStyles from './layout-styles';
import { Navigation } from './navigation';

function Layout() {
  const [collapsed, setCollapsed] = useState(true);
  const { shouldHideMenu } = menuStore((state) => state);

  const { main, navbar, shell } = LayoutStyles({ collapsed });

  const onMouseEnter = (): void => {
    setCollapsed(false);
  };

  const onMouseLeave = (): void => {
    setCollapsed(true);
  };

  return (
    <AppShell className={shell()}>
      {!shouldHideMenu && (
        <AppShell.Navbar className={navbar()} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
          <Navigation collapsed={collapsed} setCollapsed={setCollapsed} />
        </AppShell.Navbar>
      )}

      {/* Adding ID MRSF-963 fixing table do not remove or change id */}
      <AppShell.Main className={main({ shouldHideMenu: !shouldHideMenu })} id="main-shell">
        <Outlet />
      </AppShell.Main>

      {/* TODO: Add Footer */}
      <LogoutModal />
    </AppShell>
  );
}

export default Layout;
