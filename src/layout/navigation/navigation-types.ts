import type { ReactNode } from 'react';

import type { UseState } from 'types';

export type MenuItem = {
  name: string;
  url: string;
  icon?: ReactNode;
  submenu?: MenuItem[];
  secondary?: boolean;
};

export type NavigationProps = {
  collapsed: boolean;
  setCollapsed: UseState<boolean>;
};

export type Menu = MenuItem[];
