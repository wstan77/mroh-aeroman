// Get base URL from environment variables
export const DEFAULT_BASE = '/mroh-backend-hms/api';

const API_URL = process.env.REACT_APP_API_URL || '';
const RUNNING_ON_NODE = process.env.RUNNING_ON_NODE === 'true';

function restResolver(path: string) {
  const BASE = RUNNING_ON_NODE ? API_URL : DEFAULT_BASE;

  return [BASE, path]
    .filter(Boolean)
    .join('/')
    .replaceAll(/([^:]\/)\/+/g, '$1');
}

export default restResolver;
