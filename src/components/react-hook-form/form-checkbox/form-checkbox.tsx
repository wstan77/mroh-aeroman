import { forwardRef, memo } from 'react';
import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';

import Checkbox from 'components/checkbox';

import type { CheckboxProps } from '@mantine/core';
import type { FieldValues, UseControllerProps } from 'react-hook-form';

export type FormCheckboxProps<T extends FieldValues> = CheckboxProps & {
  controller: UseControllerProps<T>;
};

function Component<T extends FieldValues>(props: FormCheckboxProps<T>, ref: ForwardedRef<HTMLInputElement>) {
  const { controller, error: errorByProp, className, onChange, ...selectProps } = props;

  return (
    <Controller
      render={({ field, fieldState }) => {
        const { value } = field;
        const { error } = fieldState;
        const hasError = Boolean(error);

        return (
          <Checkbox
            {...selectProps}
            {...field}
            ref={ref}
            checked={value}
            error={hasError || errorByProp}
            className={className}
            onChange={(e) => {
              field.onChange(e);
              onChange?.(e);
            }}
          />
        );
      }}
      {...controller}
    />
  );
}

const FormCheckbox = memo(forwardRef<HTMLInputElement, FormCheckboxProps<FieldValues>>(Component)) as <T extends FieldValues>(
  props: FormCheckboxProps<T>,
) => JSX.Element;

export default FormCheckbox;
