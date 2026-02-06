import { useState } from 'react';
import type { ForwardedRef } from 'react';

import { DatePickerInput } from '@mantine/dates';

import { DATE } from 'constants/formats';
import { withForwardRef } from 'utils';

import DatePickerRightSectionMaker from './date-input-picker-right-section';
import DatePickerInputStyles from './date-input-picker-style';
import { initialValueMaker } from './date-input-picker-utils';

import type { DatePickerInputProps, DatePickerInputStylesNames, DatePickerType, DatePickerValue } from '@mantine/dates';
import type { VariantProps } from 'utils';

export type DateInputPickerProps<T extends DatePickerType = 'default'> = Omit<
  DatePickerInputProps<T>,
  'classNames' | 'variant'
> & {
  classNames?: Partial<Record<DatePickerInputStylesNames, string>>;
} & VariantProps<typeof DatePickerInputStyles>;

function Component<T extends DatePickerType = 'default'>(props: DateInputPickerProps<T>, ref: ForwardedRef<HTMLButtonElement>) {
  const {
    valueFormat = DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH,
    placeholder = DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH,
    classNames,
    size,
    clearable,
    defaultValue,
    onChange,
    type = 'default',
    ...rest
  } = props;

  const initialValue = initialValueMaker({ defaultValue, type }) as DatePickerValue<T>;

  const [value, setValue] = useState<DatePickerValue<T>>(initialValue);

  const {
    root,
    inputWrapper,
    label,
    input,
    placeholderStyle,
    error,
    day,
    calendarHeaderControl,
    calendarHeaderLevel,
    calendarHeaderControlIcon,
  } = DatePickerInputStyles({ size });

  const onValueChange = (newValue: DatePickerValue<T>) => {
    setValue(newValue);
    onChange?.(newValue);
  };

  const clearValue = () => {
    setValue(initialValue);
    onChange?.(initialValue);
  };

  return (
    <DatePickerInput
      popoverProps={{ zIndex: 295 }}
      type={type}
      valueFormat={valueFormat}
      placeholder={placeholder}
      value={value}
      onChange={onValueChange}
      classNames={{
        ...classNames,
        root: root({ className: classNames?.root }),
        wrapper: inputWrapper({ className: classNames?.wrapper }),
        label: label({ className: classNames?.label }),
        input: input({ className: classNames?.input }),
        placeholder: placeholderStyle({ className: classNames?.placeholder }),
        error: error({ className: classNames?.error }),
        calendarHeaderLevel: calendarHeaderLevel({ className: classNames?.calendarHeaderLevel }),
        calendarHeaderControl: calendarHeaderControl({ className: classNames?.calendarHeaderControl }),
        day: day({ className: classNames?.day }),
        calendarHeaderControlIcon: calendarHeaderControlIcon({ className: classNames?.calendarHeaderControlIcon }),
      }}
      labelProps={{ 'data-disabled': rest.disabled, ...rest.labelProps }}
      rightSection={DatePickerRightSectionMaker({ clearable, clearValue, type, value })}
      {...rest}
      ref={ref}
    />
  );
}

const DateInputPickerBase = withForwardRef(Component) as <T extends DatePickerType = 'default'>(
  props: DateInputPickerProps<T> & { ref?: ForwardedRef<HTMLButtonElement> },
) => JSX.Element;

export default DateInputPickerBase;
