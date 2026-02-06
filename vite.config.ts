import { execSync } from 'node:child_process';

import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import checkerPlugin from 'vite-plugin-checker';
import tsConfigPaths from 'vite-tsconfig-paths';
import zod from 'zod';

import { disableReactDeveloperTools, environmentLoader, svgTransformer } from './plugins';
import { envSchema } from './src/config/env';

const hostSchema = zod.object({
  HOST: zod.string().ip(),
  PORT: zod.coerce.number(),
});

export default defineConfig((config) => {
  const { command, mode } = config;

  const {
    MSAL_CLIENT_ID,
    MSAL_AUTHORITY_TENANT_ID,
    MSAL_AUTHORITY_POLICY,
    HOST = '127.0.0.1',
    NODE_ENV,
    OPEN_BROWSER = 'true',
    PORT = '3000',
    PUBLIC_URL,
    API_PROXY_PASS,
    VITEST,
    SESSION_TIMEOUT,
    REGISTER_DOWNLOAD_TIMEOUT,
    APPLICATION_INSIGHTS_CONNECTION_STRING,
    RUNNING_ON_NODE,
  } = loadEnv(mode, process.cwd(), '');

  hostSchema.merge(envSchema).parse({
    MSAL_CLIENT_ID,
    MSAL_AUTHORITY_TENANT_ID,
    MSAL_AUTHORITY_POLICY,
    HOST,
    PORT,
    API_PROXY_PASS,
    SESSION_TIMEOUT,
    REGISTER_DOWNLOAD_TIMEOUT,
    APPLICATION_INSIGHTS_CONNECTION_STRING,
    RUNNING_ON_NODE,
  });

  const isProd = command === 'build';
  const isTest = VITEST === 'true';

  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  const version = [year, month, day];

  try {
    version.push(execSync('/usr/bin/git rev-list --count HEAD').toString().trim());
  } catch {
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');

    version.push(`${hour}${minute}`);
  }

  return {
    base: PUBLIC_URL,
    publicDir: 'public',
    plugins: [
      environmentLoader({
        prefix: ['REACT_APP', 'MSAL'],
        additionalEnvs: {
          NODE_ENV: NODE_ENV || (isProd ? 'production' : 'development'),
          PUBLIC_URL,
          SESSION_TIMEOUT,
          REGISTER_DOWNLOAD_TIMEOUT,
          RUNNING_ON_NODE,
          APPLICATION_INSIGHTS_CONNECTION_STRING,
          REACT_APP_BUILD_NAME: version.join('.'),
        },
      }),
      isProd ? disableReactDeveloperTools() : undefined,
      isTest
        ? undefined
        : checkerPlugin({
            eslint: {
              lintCommand: 'eslint "./src/**/*.{ts,tsx}"',
              useFlatConfig: true,
            },
            overlay: {
              position: 'br',
              initialIsOpen: false,
            },
            enableBuild: true,
            typescript: true,
          }),
      react(),
      svgTransformer(),
      tsConfigPaths(),
    ].filter(Boolean),
    server: {
      open: OPEN_BROWSER === 'true',
      port: Number(PORT),
      host: HOST,
      https: {
        cert: '.vite/cert.pem',
        key: '.vite/key.pem',
      },
    },
  };
});
