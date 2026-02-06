import { forwardRef } from 'react';
import type { ForwardedRef } from 'react';

import DatePickerInputBase from './date-input-picker';

import type { DateInputPickerProps } from './date-input-picker';
import type { DatePickerType } from '@mantine/dates';

export type DateRangePickerProps<T extends DatePickerType = 'range'> = Omit<DateInputPickerProps<T>, 'type'>;

function Component<T extends DatePickerType = 'range'>(props: DateRangePickerProps<T>, ref: ForwardedRef<HTMLButtonElement>) {
  return <DatePickerInputBase type="range" {...props} ref={ref} />;
}

const DateRangeInputPicker = forwardRef(Component) as <T extends DatePickerType = 'range'>(
  props: DateRangePickerProps<T> & { ref?: ForwardedRef<HTMLButtonElement> },
) => JSX.Element;

export default DateRangeInputPicker;
