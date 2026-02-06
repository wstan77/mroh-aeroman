export const HOME = '/' as const;
export const CREATE_NEW_REVISION = '/create-new-revision' as const;
export const EMPTY = '/empty' as const;
export const LOGIN = '/login' as const;
export const SETUP = '/setup' as const;
export const PARAMETERS = '/parameters' as const;
export const DYNAMIC_VIEW = '/revision/:id/dynamic-view' as const;
export const REPORTS = '/reports/:report?' as const;
export const DASHBOARDS = '/dashboards' as const;
export const UPLOADS_LOGS = '/uploads-logs' as const;

export const REVISION = {
  INDEX: '/revision',
  BY_ID: {
    INDEX: '/revision/:revisionId',
    REVENUE_OPTIONS: '/revision/:revisionId/revenue-options',
    PARAMETERS: '/revision/:revisionId/parameters',
    REPORTS: '/revision/:revisionId/reports/:report?',
  },
} as const;

export const ROUTES = {
  HOME,
  CREATE_NEW_REVISION,
  EMPTY,
  LOGIN,
  SETUP,
  PARAMETERS,
  REPORTS,
  DASHBOARDS,
  REVISION,
  DYNAMIC_VIEW,
  UPLOADS_LOGS,
} as const;

export default ROUTES;
