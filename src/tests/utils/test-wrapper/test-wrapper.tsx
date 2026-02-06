import type { PropsWithChildren } from 'react';

import { MantineProvider } from '@mantine/core';
import { I18nextProvider } from 'react-i18next';

import { i18n } from 'config';
import { ReactQueryProvider } from 'providers';

export function TestWrapper(props: PropsWithChildren) {
  const { children } = props;

  return (
    <ReactQueryProvider>
      <MantineProvider>
        <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
      </MantineProvider>
    </ReactQueryProvider>
  );
}

export default TestWrapper;
