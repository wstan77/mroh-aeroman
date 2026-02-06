import dayjs from 'dayjs';

const storeKeys = {
  lastActivity: 'last-activity',
  auth: 'auth',
};

function getLastActivity(): number {
  const last = localStorage.getItem(storeKeys.lastActivity);

  if (!last) {
    return refreshLastActivity();
  }

  // in case of NaN
  return Number(last) || 0;
}

function refreshLastActivity(): number {
  const date = dayjs().unix();

  localStorage.setItem(storeKeys.lastActivity, String(date));

  return date;
}

function getAccessToken(): string | null {
  return localStorage.getItem(storeKeys.auth);
}

export const storage = {
  getLastActivity,
  refreshLastActivity,
  getAccessToken,
  clear: () => localStorage.clear(),
};
