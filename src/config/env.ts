import zod from 'zod';

export const envSchema = zod.object({
  MSAL_CLIENT_ID: zod.string().uuid(),
  MSAL_AUTHORITY_TENANT_ID: zod.string().uuid(),
  MSAL_AUTHORITY_POLICY: zod.string(),
  PUBLIC_URL: zod.coerce.string(),
  API_PROXY_PASS: zod.string(),
  SESSION_TIMEOUT: zod.coerce.number().positive(),
  REGISTER_DOWNLOAD_TIMEOUT: zod.coerce.number().positive(),
  APPLICATION_INSIGHTS_CONNECTION_STRING: zod.string(),
  RUNNING_ON_NODE: zod.string().optional(),
});

export default envSchema;
