import { useState } from 'react';
import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';
import { LuSearch } from 'react-icons/lu';

import { Select } from 'components/select';
import { PAGINATION } from 'constants/default';
import { PARAMETERS } from 'constants/endpoints';
import { useDebounce, useReactQuery } from 'hooks';
import { withMemoization } from 'utils';

import { searchQueryEnabler } from '../search-utils';

import type { SelectOption, SelectProps } from 'components/select';
import type { FieldValues, UseControllerProps } from 'react-hook-form';
import type { Aircraft as AircraftType, ApiResponse } from 'types';
import type { MemoizationProps } from 'utils';

type FleetTypeProps<T extends FieldValues> = Omit<SelectProps<AircraftType>, 'options'> & {
  controller?: UseControllerProps<T>;
};

function Component<T extends FieldValues>(props: FleetTypeProps<T>, ref: ForwardedRef<HTMLTextAreaElement>) {
  const { value, controller, error: errorByProp, helper, onSelectOption, ...rest } = props;

  const [search, setSearch] = useState<string>(value ?? '');
  const [searchQuery, setSearchQuery] = useState<string>(value ?? '');
  const [options, setOptions] = useState<SelectOption<AircraftType>[]>([]);
  const debouncedSetSearchQuery = useDebounce(setSearchQuery, 500);

  const { isFetching } = useReactQuery<ApiResponse<AircraftType>>({
    url: PARAMETERS.AIRCRAFT.DATA,
    searchParams: {
      ...PAGINATION.FIVE_PAGE_SIZE,
      searchText: searchQuery,
    },

    onSuccess: (response) => {
      if (response.data) {
        const completeOptions = response.data.items.map((item) => ({
          name: item.tailNumber,
          value: item.aircraftId,
          data: item,
        }));

        setOptions(completeOptions);
      }
    },
    onError: () => {
      setOptions([]);
    },
    enabled: searchQueryEnabler<AircraftType>({ searchQuery, options }),
  });

  const onSearchChange = (value: string) => {
    setSearch(value);
    setOptions([]);
    debouncedSetSearchQuery(value);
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

        const rhfOnSelectOption = (option: SelectOption<AircraftType>) => {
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
      value={search}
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

const Aircraft = withMemoization({ Component, watchedProps: ['value', 'error', 'helper'] }) as <T extends FieldValues>(
  props: MemoizationProps<FleetTypeProps<T>, HTMLTextAreaElement>,
) => JSX.Element;

export default Aircraft;
