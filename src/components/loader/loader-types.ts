import type { SVGProps } from 'react';

import type LoaderStyles from './loader-styles';
import type { VariantProps } from 'utils';

export type LoaderVariants = 'material-ui' | 'circular';

export type LoaderProps = VariantProps<typeof LoaderStyles> & {
  /**
   * The title of the loader.
   */
  title?: string;
  /**
   * The width of the loader.
   * @default 24
   */
  size?: number;
  /**
   * The value of the loader.
   * @description If `undefined`, the loader will be indeterminate.
   * @default undefined
   */
  value?: number;
  /**
   * The maximum value of the loader.
   * @default 100
   */
  maxValue?: number;
  /**
   * The variant of the loader.
   * @default 'material-ui'
   */
  variant?: LoaderVariants;
  /**
   * The Suffix of the loader.
   * @default undefined
   */
  suffix?: string;
} & Omit<SVGProps<SVGSVGElement>, 'ref'>;
