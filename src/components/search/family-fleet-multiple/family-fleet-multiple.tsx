import { useState } from 'react';
import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';
import { LuSearch } from 'react-icons/lu';

import { SelectMultiple } from 'components/select';
import { PAGINATION } from 'constants/default';
import { PARAMETERS } from 'constants/endpoints';
import { useReactQuery } from 'hooks';
import { withMemoization } from 'utils';

import type { SelectMultipleProps, SelectOption } from 'components/select';
import type { FieldValues, UseControllerProps } from 'react-hook-form';
import type { ApiResponse, CustomerForFamilyFleet } from 'types';
import type { MemoizationProps } from 'utils';

type FleetTypeProps<T extends FieldValues> = Partial<SelectMultipleProps<CustomerForFamilyFleet>> & {
  controller?: UseControllerProps<T>;
  keyValue?: keyof CustomerForFamilyFleet;
};

function Component<T extends FieldValues>(props: FleetTypeProps<T>, ref: ForwardedRef<HTMLTextAreaElement>) {
  const { controller, error: errorByProp, helper, keyValue = 'id', ...selectProps } = props;

  const [search, setSearch] = useState('');
  const [options, setOptions] = useState<SelectOption<CustomerForFamilyFleet>[]>([]);

  const { isFetching, debouncedRequest } = useReactQuery<ApiResponse<CustomerForFamilyFleet>>({
    url: PARAMETERS.FAMILY_FLEET.INDEX,
    searchParams: {
      ...PAGINATION.FIVE_PAGE_SIZE,
      searchText: search,
    },
    onSuccess: (response) => {
      if (response.data) {
        const completeOptions = response.data.items.map((item) => ({
          name: item.familyFleetName,
          value: item[keyValue] as string,
          data: item,
        }));

        setOptions([...options, ...completeOptions.filter((option) => !options.some((o) => o.value === option.value))]);
      }
    },
    enabled: false,
  });

  const onClearAll = () => {
    setOptions([]);
  };

  const onInputChange = (inputValue: string) => {
    setSearch(inputValue);
    debouncedRequest({ time: 500, listener: inputValue });

    if (!inputValue) {
      onClearAll();
    }
  };

  return controller ? (
    <Controller
      render={({ field, fieldState }) => {
        const { value, onChange, ...restOfField } = field;
        const { error } = fieldState;
        const hasError = Boolean(error);

        return (
          <SelectMultiple
            {...selectProps}
            {...restOfField}
            autoComplete
            ref={ref}
            value={value}
            setValue={onChange}
            onInputChange={onInputChange}
            onClearAll={onClearAll}
            error={hasError || errorByProp}
            helper={hasError ? error?.message : helper}
            loading={isFetching}
            startAdornment={<LuSearch size={24} className="size-6" />}
            options={options}
          />
        );
      }}
      {...controller}
    />
  ) : (
    <SelectMultiple
      {...(selectProps as SelectMultipleProps<CustomerForFamilyFleet>)}
      autoComplete
      onInputChange={onInputChange}
      loading={isFetching}
      startAdornment={<LuSearch size={22} />}
      error={errorByProp}
      helper={helper}
      options={options}
      ref={ref}
    />
  );
}

const FamilyFleetType = withMemoization({ Component, watchedProps: ['value', 'error', 'helper'] }) as <T extends FieldValues>(
  props: MemoizationProps<FleetTypeProps<T>, HTMLTextAreaElement>,
) => JSX.Element;

export default FamilyFleetType;
