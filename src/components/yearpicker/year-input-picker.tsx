import { useState } from 'react';
import type { ForwardedRef } from 'react';

import { YearPickerInput } from '@mantine/dates';

import { DatePickerRightSectionMaker, initialValueMaker } from 'components/datepicker';
import { DATE } from 'constants/formats';
import { withForwardRef } from 'utils';

import yearInputPickerStyles from './year-input-picker-styles';

import type { DatePickerType, DatePickerValue, YearPickerInputProps, YearPickerInputStylesNames } from '@mantine/dates';
import type { VariantProps } from 'tailwind-variants';

export type YearInputPickerProps<T extends DatePickerType = 'default'> = Omit<
  YearPickerInputProps<T>,
  'classNames' | 'variant' | 'value'
> & {
  classNames?: Partial<Record<YearPickerInputStylesNames, string>>;
} & VariantProps<typeof yearInputPickerStyles>;

function Component<T extends DatePickerType = 'default'>(props: YearInputPickerProps<T>, ref: ForwardedRef<HTMLButtonElement>) {
  const {
    valueFormat = DATE.YEAR_FULL,
    placeholder = DATE.YEAR_FULL,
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
    calendarHeaderControl,
    calendarHeaderLevel,
    calendarHeaderControlIcon,
    year,
  } = yearInputPickerStyles({ size });

  const onValueChange = (newValue: DatePickerValue<T>) => {
    setValue(newValue);
    onChange?.(newValue);
  };

  const clearValue = () => {
    setValue(initialValue);
    onChange?.(initialValue);
  };

  return (
    <YearPickerInput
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
        calendarHeaderControlIcon: calendarHeaderControlIcon({ className: classNames?.calendarHeaderControlIcon }),
        yearsListControl: year({ className: classNames?.yearsListControl }),
      }}
      labelProps={{ 'data-disabled': rest.disabled, ...rest.labelProps }}
      rightSection={DatePickerRightSectionMaker({ clearable, clearValue, type, value })}
      {...rest}
      ref={ref}
    />
  );
}

const YearInputPickerBase = withForwardRef(Component) as <T extends DatePickerType = 'default'>(
  props: YearInputPickerProps<T> & { ref?: ForwardedRef<HTMLButtonElement> },
) => JSX.Element;

export default YearInputPickerBase;
