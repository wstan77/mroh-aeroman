export type ControlEvent = {
  type: 'claim' | 'login' | 'refresh' | 'sync' | 'unload';
};

export type LogoutReason = 'user' | 'timeout' | 'error';

export type LogoutEvent = {
  type: 'logout';
  reason: LogoutReason;
};

export type ControlPackage = {
  tabId: string;
} & (LogoutEvent | ControlEvent);
