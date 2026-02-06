import { StrictMode } from 'react';

import { MantineProvider } from '@mantine/core';
import { AppInsightsErrorBoundary } from '@microsoft/applicationinsights-react-js';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { RouterProvider } from 'react-router-dom';
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';

import './index.css';
import { i18n } from './config';
import { reactPlugin } from './config/application-insights';
import { MsalBrowserProvider, ReactQueryProvider } from './providers';
import { router } from './router';

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js');
} else {
  console.error('Service Worker not supported');
}

const root = document.querySelector('#root');

if (root) {
  createRoot(root).render(
    <StrictMode>
      <AppInsightsErrorBoundary
        onError={(error, errorInfo) => {
          console.error('Error:', error, errorInfo);
          reactPlugin.trackException({ exception: error });

          return (
            <div>
              <h1>I believe something went wrong</h1>
            </div>
          );
        }}
        appInsights={reactPlugin}>
        <I18nextProvider i18n={i18n}>
          <ReactQueryProvider>
            <MsalBrowserProvider>
              <MantineProvider>
                <RouterProvider router={router} />
              </MantineProvider>
            </MsalBrowserProvider>
          </ReactQueryProvider>
        </I18nextProvider>
      </AppInsightsErrorBoundary>
    </StrictMode>,
  );
}
