import { Private } from 'auth';
import { ROUTES } from 'constants/routes';
import { Home } from 'pages';
import DynamicView from 'pages/dynamic-view';
import Parameters from 'pages/parameters';
import Reports from 'pages/reports';
import RevenueOptions from 'pages/revenue-options';
import Revision from 'pages/revision';
import UploadsLogs from 'pages/uploads-logs';

import type { RouteObject } from 'react-router-dom';

export const PRIVATE: RouteObject[] = [
  {
    id: 'private',
    element: <Private />,
    errorElement: <Private />,
    children: [
      {
        path: ROUTES.HOME,
        element: <Home />,
      },
      {
        path: ROUTES.PARAMETERS,
        element: <Parameters />,
      },
      {
        path: ROUTES.REVISION.BY_ID.PARAMETERS,
        element: <Parameters />,
      },
      {
        path: ROUTES.REVISION.BY_ID.INDEX,
        element: <Revision />,
      },
      {
        path: ROUTES.REVISION.BY_ID.REVENUE_OPTIONS,
        element: <RevenueOptions />,
      },
      {
        path: ROUTES.REVISION.BY_ID.REPORTS,
        element: <Reports />,
      },
      {
        path: ROUTES.DYNAMIC_VIEW,
        element: <DynamicView />,
      },
      {
        path: ROUTES.UPLOADS_LOGS,
        element: <UploadsLogs />,
      },
      {
        path: ROUTES.REPORTS,
        element: <Reports />,
      },
      {
        path: '*',
        element: <div>not found</div>,
      },
    ],
  },
];
