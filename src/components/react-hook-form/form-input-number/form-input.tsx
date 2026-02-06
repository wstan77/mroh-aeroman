import { forwardRef, memo } from 'react';
import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';

import InputNumber from 'components/input-number';

import type { InputNumberProps } from 'components/input-number';
import type { FieldValues, UseControllerProps } from 'react-hook-form';

export type FormInputNumberProps<T extends FieldValues> = InputNumberProps & {
  controller: UseControllerProps<T>;
};

function Component<T extends FieldValues>(
  props: FormInputNumberProps<T>,
  ref: ForwardedRef<HTMLTextAreaElement & HTMLInputElement>,
) {
  const { controller, helper, error: errorByProp, ...restOfProps } = props;

  return (
    <Controller
      render={({ field, fieldState }) => {
        const { value = '' } = field;
        const { error } = fieldState;
        const hasError = Boolean(error);

        return (
          <InputNumber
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

const FormInputNumber = memo(
  forwardRef<HTMLInputElement & HTMLTextAreaElement, FormInputNumberProps<FieldValues>>(Component),
) as <T extends FieldValues>(props: FormInputNumberProps<T>) => JSX.Element;

export default FormInputNumber;
