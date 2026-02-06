import { useState } from 'react';
import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';
import { LuSearch } from 'react-icons/lu';

import { Select } from 'components/select';
import { PAGINATION } from 'constants/default';
import { PARAMETERS } from 'constants/endpoints';
import { useReactQuery } from 'hooks';
import { withMemoization } from 'utils';

import type { SelectOption, SelectProps } from 'components/select';
import type { FieldValues, UseControllerProps } from 'react-hook-form';
import type { ApiResponse, CategoryParameters } from 'types';
import type { MemoizationProps } from 'utils';

type CheckTypeProps<T extends FieldValues> = Omit<SelectProps<CategoryParameters>, 'options'> & {
  controller?: UseControllerProps<T>;
};

function Component<T extends FieldValues>(props: CheckTypeProps<T>, ref: ForwardedRef<HTMLTextAreaElement>) {
  const { value, controller, error: errorByProp, helper, onSelectOption, ...rest } = props;

  const [searchText, setSearchText] = useState(value ?? '');
  const [options, setOptions] = useState<SelectOption<CategoryParameters>[]>([]);

  const { isFetching, debouncedRequest } = useReactQuery<ApiResponse<CategoryParameters>>({
    url: PARAMETERS.CATEGORY.INDEX,
    searchParams: {
      ...PAGINATION.FIVE_PAGE_SIZE,
      searchText,
    },
    onSuccess: (response) => {
      if (response.data) {
        setOptions(
          response.data.items.map((item) => ({
            name: `${item.endProbability}%  - ${item.categoryName}`,
            value: item.categoryId,
            data: item,
          })),
        );
      }
    },
    onError: () => {
      setOptions([]);
    },
    enabled: false,
  });

  const onSearchChange = (value: string) => {
    setSearchText(value);
    setOptions([]);
    debouncedRequest({ time: 500, listener: value });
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
        const rhfOnSelectOption = (option: SelectOption<CategoryParameters>) => {
          field.onChange(option.value);

          if (onSelectOption) {
            onSelectOption(option);
          }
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
            loading={isFetching}
            startAdornment={<LuSearch size={22} />}
            options={options}
          />
        );
      }}
      {...controller}
    />
  ) : (
    <Select
      autoComplete
      ref={ref}
      value={searchText}
      setValue={onSearchChange}
      loading={isFetching}
      startAdornment={<LuSearch size={22} />}
      options={options}
      onSelectOption={onSelectOption}
      error={errorByProp}
      helper={helper}
      {...rest}
    />
  );
}

const Category = withMemoization({ Component, watchedProps: ['value', 'error', 'helper'] }) as <T extends FieldValues>(
  props: MemoizationProps<CheckTypeProps<T>, HTMLTextAreaElement>,
) => JSX.Element;

export default Category;
