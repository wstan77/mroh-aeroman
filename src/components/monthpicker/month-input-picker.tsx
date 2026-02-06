import { useState } from 'react';
import type { ForwardedRef } from 'react';

import { MonthPickerInput } from '@mantine/dates';

import { DatePickerRightSectionMaker, initialValueMaker } from 'components/datepicker';
import { DATE } from 'constants/formats';
import { withForwardRef } from 'utils';

import monthInputPickerStyles from './month-input-picker-styles';

import type { DatePickerType, DatePickerValue, MonthPickerInputProps, MonthPickerInputStylesNames } from '@mantine/dates';
import type { VariantProps } from 'tailwind-variants';

export type MonthInputPickerProps<T extends DatePickerType = 'default'> = Omit<
  MonthPickerInputProps<T>,
  'classNames' | 'variant' | 'value'
> & {
  classNames?: Partial<Record<MonthPickerInputStylesNames, string>>;
} & VariantProps<typeof monthInputPickerStyles>;

function isSameMonth(a?: Date | null, b?: Date | null) {
  return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function Component<T extends DatePickerType = 'default'>(
  props: MonthInputPickerProps<T>,
  ref: ForwardedRef<HTMLButtonElement>,
) {
  const {
    valueFormat = DATE.MONTH_YEAR_TWO_DIGIT_DASH,
    placeholder = DATE.MONTH_YEAR_TWO_DIGIT_DASH,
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
    month,
  } = monthInputPickerStyles({ size });

  const onValueChange = (newValue: DatePickerValue<T>) => {
    if (type === 'range') {
      const [nextStart, nextEnd] = (newValue as unknown as [Date | null, Date | null]) ?? [null, null];
      const [prevStart] = (value as unknown as [Date | null, Date | null]) ?? [null, null];

      if (nextStart && !nextEnd && prevStart && isSameMonth(prevStart, nextStart)) {
        const fixed = [nextStart, nextStart] as unknown as DatePickerValue<T>;

        setValue(fixed);
        onChange?.(fixed);

        return;
      }
    }

    setValue(newValue);
    onChange?.(newValue);
  };

  const clearValue = () => {
    setValue(initialValue);
    onChange?.(initialValue);
  };

  return (
    <MonthPickerInput
      popoverProps={{ zIndex: 295 }}
      type={type}
      valueFormat={valueFormat}
      placeholder={placeholder}
      value={value}
      onChange={onValueChange}
      {...(type === 'range' ? { allowSingleDateInRange: true as T extends 'range' ? boolean : never } : {})}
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
        monthsListControl: month({ className: classNames?.monthsListControl }),
      }}
      labelProps={{ 'data-disabled': rest.disabled, ...rest.labelProps }}
      rightSection={DatePickerRightSectionMaker({ clearable, clearValue, type, value })}
      {...rest}
      ref={ref}
    />
  );
}

const MonthInputPickerBase = withForwardRef(Component) as <T extends DatePickerType = 'default'>(
  props: MonthInputPickerProps<T> & { ref?: ForwardedRef<HTMLButtonElement> },
) => JSX.Element;

export default MonthInputPickerBase;
