import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';

import { DatePickerInputBase } from 'components/datepicker';

import type { DateInputPickerProps } from 'components/datepicker';
import type { FieldValues, UseControllerProps } from 'react-hook-form';

export type FormDatePickerProps<T extends FieldValues> = DateInputPickerProps & {
  controller: UseControllerProps<T>;
};

function FormDatePicker<T extends FieldValues>(props: FormDatePickerProps<T>, ref: ForwardedRef<HTMLButtonElement>) {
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
          <DatePickerInputBase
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
