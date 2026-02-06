import { forwardRef, memo } from 'react';
import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';

import { Input } from 'components/input';

import type { InputProps } from 'components/input';
import type { FieldValues, UseControllerProps } from 'react-hook-form';

export type FormInputProps<T extends FieldValues> = InputProps & {
  controller: UseControllerProps<T>;
};

function Component<T extends FieldValues>(props: FormInputProps<T>, ref: ForwardedRef<HTMLTextAreaElement & HTMLInputElement>) {
  const { controller, helper, error: errorByProp, ...restOfProps } = props;

  return (
    <Controller
      render={({ field, fieldState }) => {
        const { value = '' } = field;
        const { error } = fieldState;
        const hasError = Boolean(error);

        return (
          <Input
            {...restOfProps}
            {...field}
            inputRef={ref}
            value={value}
            error={hasError || errorByProp}
            helper={hasError ? error?.message : helper}
          />
        );
      }}
      {...controller}
    />
  );
}

const FormInput = memo(forwardRef<HTMLTextAreaElement & HTMLInputElement, FormInputProps<FieldValues>>(Component)) as <
  T extends FieldValues,
>(
  props: FormInputProps<T>,
) => JSX.Element;

export default FormInput;
