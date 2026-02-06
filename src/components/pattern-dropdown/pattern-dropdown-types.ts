import type { FocusEvent } from 'react';

import type { InputProps } from 'components/input';

export type SelectPatternOption<TData> = {
  id: string;
  name: string;
  value: string;
  imageUrl: string;
  data?: TData;
};

export type PatternDropdownProps<TData> = Omit<InputProps, 'autoComplete'> & {
  autoComplete?: boolean;
  options: SelectPatternOption<TData>[];
  onSelectOption?: (option: SelectPatternOption<TData>) => void;
  onFocus?: (e?: FocusEvent<HTMLTextAreaElement, Element>) => void;
  onBlur?: (e?: FocusEvent<HTMLTextAreaElement, Element>) => void;
};
