const { SESSION_TIMEOUT } = process.env;

export const LOCAL_STORAGE = {
  AUTH: 'auth',
} as const;

export const PAGINATION = {
  FIVE_PAGE_SIZE: {
    pageIndex: 0,
    pageSize: 5,
  },
  TEN_PAGE_SIZE: {
    pageIndex: 0,
    pageSize: 10,
  },
} as const;

export const NOTIFICATION_CLOSE_TIME = {
  DEFAULT: 12000,
} as const;

export const TIME = {
  FIVE_MINUTES: 300_000,
  TEN_MINUTES: 600_000,
  TEN_SECONDS: 10_000,
  FIFTEEN_MINUTES: 900_000,
  ONE_MINUTE: 60_000,
  ONE_HOUR: 3_600_000,
  ONE_DAY: 86_400_000,
  ONE_SECOND: 1000,
  TWO_MINUTES: 120_000,
  TWO_SECONDS: 2000,
  THIRTY_SECONDS: 30_000,
} as const;

export const ROLES = {
  PARAMETERS: {
    MANAGE: 'Parameters.manage',
  },
} as const;

export const TIMEOUT = {
  // 5 minutes as default
  SESSION: Number(SESSION_TIMEOUT) || 600,
  LOGOUT_WARNING: 60,
};

const DEFAULT = {
  LOCAL_STORAGE,
  PAGINATION,
  NOTIFICATION_CLOSE_TIME,
  TIME,
  TIMEOUT,
} as const;

export default DEFAULT;
