import { useMemo, useState } from 'react';
import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';
import { LuSearch } from 'react-icons/lu';

import { Select } from 'components/select';
import { withMemoization } from 'utils';

import type { SelectOption, SelectProps } from 'components/select';
import type { FieldValues, UseControllerProps } from 'react-hook-form';
import type { Icon } from 'types';
import type { MemoizationProps } from 'utils';

type IconListProps<T extends FieldValues> = Omit<SelectProps<Icon>, 'options'> & {
  controller?: UseControllerProps<T>;
  options: SelectOption<Icon>[];
};

function Component<T extends FieldValues>(props: IconListProps<T>, ref: ForwardedRef<HTMLTextAreaElement>) {
  const { value, controller, error: errorByProp, helper, options: allOptions, onSelectOption, ...rest } = props;

  const [search, setSearch] = useState<string>(value ?? '');

  const filteredOptions = useMemo(() => {
    const term = search.toLowerCase();

    return allOptions.filter((option) => option.name.toLowerCase().includes(term));
  }, [search, allOptions]);

  const onSearchChange = (value: string) => {
    setSearch(value);
  };

  return controller ? (
    <Controller
      render={({ field, fieldState }) => {
        const { error } = fieldState;
        const hasError = Boolean(error);

        const rhfSearchChange = (value: string) => {
          field.onChange(value);
          onSearchChange(value);
        };

        const rhfOnSelectOption = (option: SelectOption<Icon>) => {
          field.onChange(option.value);
          onSelectOption?.(option);
        };

        return (
          <Select
            {...rest}
            autoComplete
            ref={ref}
            value={field.value}
            setValue={rhfSearchChange}
            error={hasError || errorByProp}
            helper={hasError ? error?.message : helper}
            onSelectOption={rhfOnSelectOption}
            loading={false}
            startAdornment={<LuSearch size={22} />}
            options={filteredOptions}
          />
        );
      }}
      {...controller}
    />
  ) : (
    <Select
      autoComplete
      ref={ref}
      value={search}
      setValue={onSearchChange}
      loading={false}
      startAdornment={<LuSearch size={22} />}
      options={filteredOptions}
      onSelectOption={onSelectOption}
      error={errorByProp}
      helper={helper}
      {...rest}
    />
  );
}

const IconList = withMemoization({ Component, watchedProps: ['value', 'error', 'helper', 'options'] }) as <
  T extends FieldValues,
>(
  props: MemoizationProps<IconListProps<T>, HTMLTextAreaElement>,
) => JSX.Element;

export default IconList;
