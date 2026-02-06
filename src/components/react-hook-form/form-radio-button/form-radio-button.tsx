import { forwardRef, memo } from 'react';
import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';

import RadioButton from '../../radio';

import type { RadioProps } from '@mantine/core';
import type { FieldValues, UseControllerProps } from 'react-hook-form';

export type FormRadioButtonProps<T extends FieldValues> = RadioProps & {
  controller: UseControllerProps<T>;
  options?: {
    value: string;
    label: string;
    tooltip?: string;
  }[];
};

function Component<T extends FieldValues>(props: FormRadioButtonProps<T>, ref: ForwardedRef<HTMLInputElement>) {
  const { controller, error: errorByProp, variant, ...radioProps } = props;

  return (
    <Controller
      {...controller}
      render={({ field, fieldState }) => {
        const { value, onChange, ref: fieldRef, ...fieldRest } = field;
        const { error } = fieldState;
        const hasError = Boolean(error) || Boolean(errorByProp);

        if (variant === 'group') {
          return (
            <RadioButton
              variant="group"
              {...radioProps}
              {...fieldRest}
              value={value ?? ''}
              onChange={onChange}
              error={hasError}
            />
          );
        }

        const singleValue = radioProps.value ?? '';

        return (
          <RadioButton
            variant="single"
            {...radioProps}
            {...fieldRest}
            checked={value === singleValue}
            onChange={() => onChange(singleValue)}
            error={hasError}
            ref={ref ?? fieldRef}
          />
        );
      }}
    />
  );
}

const FormRadioButton = memo(forwardRef<HTMLInputElement, FormRadioButtonProps<FieldValues>>(Component)) as <
  T extends FieldValues,
>(
  props: FormRadioButtonProps<T>,
) => JSX.Element;

export default FormRadioButton;
