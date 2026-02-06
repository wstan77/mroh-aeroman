import type { HTMLAttributes, ReactNode } from 'react';

import type AlertStyles from './alert-styles';
import type { VariantProps } from 'utils';

export type AlertProps = VariantProps<typeof AlertStyles> & {
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
  content?: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, 'content'>;
