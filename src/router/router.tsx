import { createBrowserRouter, Outlet } from 'react-router-dom';

import { PRIVATE } from './router-private';
import { PUBLIC } from './router-public';

const { PUBLIC_URL = '/' } = process.env;

export const router = createBrowserRouter(
  [
    {
      element: <Outlet />,
      children: [...PRIVATE, ...PUBLIC],
    },
  ],
  {
    basename: PUBLIC_URL,
  },
);

export default router;
