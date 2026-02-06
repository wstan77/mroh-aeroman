import type { AccountInfo, AuthenticationResult } from '@azure/msal-browser';

export type MsalOnSuccess = {
  auth: AuthenticationResult;
  activeAccount?: AccountInfo;
};

export type MsalResponse =
  | {
      error: undefined;
      auth: AuthenticationResult;
      activeAccount?: AccountInfo;
    }
  | {
      error: Error;
      auth: undefined;
      activeAccount: undefined;
    };

export type MsalLoginRequestProps = {
  onLoginSuccess?: (data: MsalOnSuccess) => void;
  onLoginFailure?: (error: Error) => void;
};

export type MsalRefreshRequestProps = {
  onRefreshSuccess?: (data: MsalOnSuccess) => void;
  onRefreshFailure?: (error: Error) => void;
};

export type MsalSignOutRequestProps = {
  onSignOutSuccess?: () => void;
  onSignOutFailure?: (error: Error) => void;
};
