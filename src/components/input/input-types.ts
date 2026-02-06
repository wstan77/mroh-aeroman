import type { ForwardedRef, HTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';

import type inputStyles from './input-styles';
import type { VariantProps } from 'utils';

export type InputBase = {
  label?: ReactNode;
  helper?: ReactNode;
  endAdornment?: ReactNode;
  startAdornment?: ReactNode;
  sideAdornment?: ReactNode;
  fixedHeightWithHelperText?: boolean;
  inputRef?: ForwardedRef<HTMLTextAreaElement & HTMLInputElement>;
  type?: HTMLInputElement['type'];
};

export type InputProps = VariantProps<typeof inputStyles> & {
  containerProps?: HTMLAttributes<HTMLDivElement>;
  helperProps?: HTMLAttributes<HTMLDivElement>;
  inputContainerProps?: HTMLAttributes<HTMLDivElement>;
  labelProps?: HTMLAttributes<HTMLLabelElement>;
  startAdornmentProps?: HTMLAttributes<HTMLDivElement>;
  endAdornmentProps?: HTMLAttributes<HTMLDivElement>;
  sideContainerProps?: HTMLAttributes<HTMLDivElement>;
  nowhitespaces?: boolean;
  uppercase?: boolean;
  firstLetterCapitalized?: boolean;
  noDecimals?: boolean;
  endMask?: string;
} & InputBase &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'>;
