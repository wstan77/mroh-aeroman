import type { ReactNode } from 'react';

import type LinkStyles from './link-styles';
import type { LinkProps as ReactRouterLinkProps } from 'react-router-dom';
import type { VariantProps } from 'utils';

export type LinkProps = VariantProps<typeof LinkStyles> & {
  endAdornment?: ReactNode;
  startAdornment?: ReactNode;
} & ReactRouterLinkProps;
