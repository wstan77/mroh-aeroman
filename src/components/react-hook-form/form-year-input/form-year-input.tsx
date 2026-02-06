import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';

import YearInputPickerBase from 'components/yearpicker';

import type { YearInputPickerProps } from 'components/yearpicker';
import type { FieldValues, UseControllerProps } from 'react-hook-form';

export type FormYearPickerProps<T extends FieldValues> = YearInputPickerProps & {
  controller: UseControllerProps<T>;
};

function FormYearPicker<T extends FieldValues>(props: FormYearPickerProps<T>, ref: ForwardedRef<HTMLButtonElement>) {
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
          <YearInputPickerBase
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

export default FormYearPicker;
