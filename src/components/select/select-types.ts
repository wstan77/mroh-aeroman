import type { ReactNode } from 'react';

import type { PopoverProps } from '@mantine/core';
import type { InputProps } from 'components/input';

export type SelectOption<TData> = {
  name: string;
  value: string;
  data?: TData;
  meta?: {
    optionStartAdornment?: ReactNode;
  };
};

export type SelectProps<TData> = Omit<InputProps, 'autoComplete'> & {
  value?: string;
  setValue?: (value: string) => void;
  autoComplete?: boolean;
  options: SelectOption<TData>[];
  selectedOption?: SelectOption<TData>;
  onSelectOption?: (option: SelectOption<TData>) => void;
  valueKey?: keyof TData;
  labelFn?: (option: SelectOption<TData>) => string;
  optionClassName?: string;
  defaultEndAdornment?: boolean;
  withinPortal?: boolean;
  popoverProps?: PopoverProps;
};

export type SelectMultipleProps<TData> = Omit<InputProps, 'autoComplete' | 'value' | 'setValue'> & {
  autoComplete?: boolean;
  valueKey?: keyof TData;
  options: SelectOption<TData>[];
  value: SelectOption<TData>[];
  setValue?: (value: SelectOption<TData>[]) => void;
  onSelectOption?: (option: SelectOption<TData>) => void;
  onInputChange?: (value: string) => void;
  onClearAll?: () => void;
  transformOptionName?: (option: SelectOption<TData>) => string;
  customSelectPlaceholder?: string;
  popoverProps?: PopoverProps;
};
