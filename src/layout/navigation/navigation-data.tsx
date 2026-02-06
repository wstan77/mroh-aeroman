import {
  LuFileBarChart,
  LuFileDigit,
  LuFileLineChart,
  LuFileText,
  LuHome,
  LuLayoutDashboard,
  LuList,
  LuPlus,
  LuSettings2,
} from 'react-icons/lu';

import { ROUTES } from '../../constants';

import type { Menu as MenuType } from './navigation-types';

const Menu: MenuType = [
  {
    name: 'Home',
    url: ROUTES.HOME,
    icon: <LuHome />,
  },
  {
    name: 'New Revision',
    url: ROUTES.CREATE_NEW_REVISION,
    icon: <LuPlus />,
    secondary: true,
  },
  {
    name: 'Revision Log',
    url: ROUTES.HOME,
    icon: <LuList />,
    secondary: true,
  },
  {
    name: 'Parameters',
    url: ROUTES.PARAMETERS,
    icon: <LuSettings2 />,
  },
  {
    name: 'Reports',
    url: ROUTES.REPORTS.replace(':report', ''),
    icon: <LuFileText />,
    submenu: [
      {
        name: 'BLH & Revenue',
        url: ROUTES.REPORTS.replace(':report', 'blh'),
        icon: <LuFileDigit />,
        secondary: true,
      },
      {
        name: 'Forecast',
        url: ROUTES.REPORTS.replace(':report', 'forecast'),
        icon: <LuFileBarChart />,
        secondary: true,
      },
      {
        name: 'HMS Report',
        url: ROUTES.REPORTS.replace(':report', 'hms'),
        icon: <LuFileLineChart />,
        secondary: true,
      },
      {
        name: 'Duplicate Report',
        url: ROUTES.REPORTS.replace(':report', 'duplicate'),
        icon: <LuFileBarChart />,
        secondary: true,
      },
    ],
  },
  {
    name: 'Dashboards',
    url: ROUTES.UPLOADS_LOGS,
    icon: <LuLayoutDashboard />,
  },
];

export default Menu;
