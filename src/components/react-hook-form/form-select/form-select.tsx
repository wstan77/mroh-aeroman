import { forwardRef, memo } from 'react';
import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';

import { Select } from 'components/select';

import type { SelectOption, SelectProps } from 'components/select';
import type { FieldValues, UseControllerProps } from 'react-hook-form';

export type FormSelectProps<T extends FieldValues, TData> = Omit<SelectProps<TData>, 'value'> & {
  controller: UseControllerProps<T>;
  optionClassName?: string;
};

function Component<T extends FieldValues, TData>(props: FormSelectProps<T, TData>, ref: ForwardedRef<HTMLTextAreaElement>) {
  const { controller, helper, error: errorByProp, options, onSelectOption, optionClassName, ...selectProps } = props;

  return (
    <Controller
      render={({ field, fieldState }) => {
        const { value = '' } = field;
        const { error } = fieldState;
        const hasError = Boolean(error);

        const onChange = (option: SelectOption<TData>) => {
          field.onChange(option.value);
          onSelectOption?.(option);
        };

        return (
          <Select
            {...selectProps}
            {...field}
            ref={ref}
            value={options.find((option) => option.value === value)?.name}
            options={options}
            error={hasError || errorByProp}
            helper={hasError ? error?.message : helper}
            onSelectOption={onChange}
            optionClassName={optionClassName}
          />
        );
      }}
      {...controller}
    />
  );
}

const FormInputSelect = memo(forwardRef<HTMLTextAreaElement, FormSelectProps<FieldValues, unknown>>(Component)) as <
  T extends FieldValues,
  TData,
>(
  props: FormSelectProps<T, TData>,
) => JSX.Element;

export default FormInputSelect;
