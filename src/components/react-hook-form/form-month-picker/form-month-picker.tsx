import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';

import { MonthInputPickerBase } from 'components/monthpicker';

import type { MonthInputPickerProps } from 'components/monthpicker';
import type { FieldValues, UseControllerProps } from 'react-hook-form';

export type FormMonthPickerProps<T extends FieldValues> = MonthInputPickerProps & {
  controller: UseControllerProps<T>;
};

function FormDatePicker<T extends FieldValues>(props: FormMonthPickerProps<T>, ref: ForwardedRef<HTMLButtonElement>) {
  const { controller, error: errorByProp, type, ...restOfProps } = props;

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
          <MonthInputPickerBase
            {...restOfProps}
            {...field}
            ref={ref}
            onChange={onChange}
            error={hasError ? errorMessage() : errorByProp}
            type={type}
          />
        );
      }}
      {...controller}
    />
  );
}

export default FormDatePicker;
