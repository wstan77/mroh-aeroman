import { ReactPlugin } from '@microsoft/applicationinsights-react-js';
import { ApplicationInsights } from '@microsoft/applicationinsights-web';
import { createBrowserHistory } from 'history';

// Enable App Insights only in production by using NODE_ENV environment variable
const isAppInsightsEnabled = process.env.NODE_ENV === 'production';
const connectionString = process.env.APPLICATION_INSIGHTS_CONNECTION_STRING;

const browserHistory = createBrowserHistory();
const reactPlugin = new ReactPlugin();
const appInsights = new ApplicationInsights({
  config: {
    connectionString,
    extensions: [reactPlugin],
    extensionConfig: {
      [reactPlugin.identifier]: { history: browserHistory },
    },
    disableTelemetry: !isAppInsightsEnabled,
  },
});

// enable just in production and if connectionString is provided
if (isAppInsightsEnabled && connectionString) {
  appInsights.loadAppInsights();
}

export { appInsights, reactPlugin };
