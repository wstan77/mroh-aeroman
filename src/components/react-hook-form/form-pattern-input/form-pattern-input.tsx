import { forwardRef, memo } from 'react';
import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';

import { PatternDropdown } from 'components/pattern-dropdown';

import type { PatternDropdownProps } from 'components/pattern-dropdown';
import type { FieldValues, UseControllerProps } from 'react-hook-form';

export type FormPatterProps<T extends FieldValues, TData> = Omit<PatternDropdownProps<TData>, 'value' | 'onSelectOption'> & {
  controller: UseControllerProps<T>;
};

function Component<T extends FieldValues, TData>(props: FormPatterProps<T, TData>, ref: ForwardedRef<HTMLTextAreaElement>) {
  const { controller, helper, error: errorByProp, onFocus, onBlur, ...selectProps } = props;

  return (
    <Controller
      render={({ field, fieldState }) => {
        const { value = '' } = field;
        const { error } = fieldState;
        const hasError = Boolean(error);

        return (
          <PatternDropdown
            {...selectProps}
            {...field}
            ref={ref}
            value={value}
            error={hasError || errorByProp}
            helper={hasError ? error?.message : helper}
            onSelectOption={(option) => field.onChange(option.value)}
            onFocus={(e) => {
              onFocus?.(e);
            }}
            onBlur={(e) => {
              onBlur?.(e);
            }}
          />
        );
      }}
      {...controller}
    />
  );
}

const FormPatternInput = memo(forwardRef<HTMLTextAreaElement, FormPatterProps<FieldValues, unknown>>(Component)) as <
  T extends FieldValues,
  TData,
>(
  props: FormPatterProps<T, TData>,
) => JSX.Element;

export default FormPatternInput;
