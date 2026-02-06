import { forwardRef, memo } from 'react';
import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';

import { ColorInput } from 'components/color-input';

import type { ColorInputProps } from 'components/color-input';
import type { FieldValues, UseControllerProps } from 'react-hook-form';

export type FormInputProps<T extends FieldValues> = ColorInputProps & {
  controller: UseControllerProps<T>;
};

function Component<T extends FieldValues>(props: FormInputProps<T>, ref: ForwardedRef<HTMLInputElement>) {
  const { controller, error: errorByProp, ...restOfProps } = props;

  return (
    <Controller
      render={({ field, fieldState }) => {
        const { value = '' } = field;
        const { error } = fieldState;
        const hasError = Boolean(error);

        return (
          <ColorInput
            {...restOfProps}
            {...field}
            ref={ref}
            value={value}
            error={hasError ? error?.message : errorByProp}
            onBlur={(e) => {
              field.onBlur();
              restOfProps.onBlur?.(e);
            }}
          />
        );
      }}
      {...controller}
    />
  );
}

const FormColorInput = memo(forwardRef<HTMLInputElement, FormInputProps<FieldValues>>(Component)) as <T extends FieldValues>(
  props: FormInputProps<T>,
) => JSX.Element;

export default FormColorInput;
