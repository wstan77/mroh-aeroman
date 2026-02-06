import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';

import { DateRangeInputPicker } from 'components/datepicker';

import type { DateRangePickerProps } from 'components/datepicker';
import type { FieldValues, UseControllerProps } from 'react-hook-form';

export type FormDateRangePicker<T extends FieldValues> = DateRangePickerProps & {
  controller: UseControllerProps<T>;
};

function FormDatePicker<T extends FieldValues>(props: FormDateRangePicker<T>, ref: ForwardedRef<HTMLButtonElement>) {
  const { controller, error: errorByProp, ...restOfProps } = props;

  return (
    <Controller
      render={({ field, fieldState }) => {
        const { onChange } = field;
        const { error } = fieldState;
        const hasError = Boolean(error);

        const errorMessage = () => {
          if (Array.isArray(error)) {
            return error[0]?.message;
          }

          return error?.message;
        };

        return (
          <DateRangeInputPicker
            {...restOfProps}
            {...field}
            ref={ref}
            onChange={onChange}
            error={hasError ? errorMessage() : errorByProp}
          />
        );
      }}
      {...controller}
    />
  );
}

export default FormDatePicker;
