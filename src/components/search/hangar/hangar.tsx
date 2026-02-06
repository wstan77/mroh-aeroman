import { useState } from 'react';
import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';
import { LuSearch } from 'react-icons/lu';

import { Select } from 'components/select';
import { PARAMETERS } from 'constants/endpoints';
import { useDebounce, useReactQuery } from 'hooks';
import { withMemoization } from 'utils';

import { searchQueryEnabler } from '../search-utils';

import type { SelectOption, SelectProps } from 'components/select';
import type { FieldValues, UseControllerProps } from 'react-hook-form';
import type { ApiResponse, Hangar as HangarType } from 'types';
import type { MemoizationProps } from 'utils';

type HangarTypeProps<T extends FieldValues> = Omit<SelectProps<HangarType>, 'options'> & {
  controller?: UseControllerProps<T>;
  revisionId: string;
};

function Component<T extends FieldValues>(props: HangarTypeProps<T>, ref: ForwardedRef<HTMLTextAreaElement>) {
  const { value, controller, error: errorByProp, helper, revisionId, onSelectOption, ...rest } = props;

  const [search, setSearch] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [options, setOptions] = useState<SelectOption<HangarType>[]>([]);
  const debouncedSetSearchQuery = useDebounce(setSearchQuery, 500);

  const { isFetching } = useReactQuery<ApiResponse<HangarType>>({
    url: PARAMETERS.REVISIONS.BY_ID.HANGAR.INDEX(revisionId),
    searchParams: {
      searchText: searchQuery,
      activeOnly: true,
    },
    onSuccess: (response) => {
      if (response.data) {
        const completeOptions = response.data.items.map((item) => ({
          name: item.hangarName,
          value: item.id,
          data: item,
        }));

        setOptions(completeOptions);
      }
    },
    onError: () => {
      setOptions([]);
    },
    enabled: searchQueryEnabler<HangarType>({ searchQuery, options }),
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

        const setValue = (value: string) => {
          field.onChange(value);
          onSearchChange(value);
        };

        const rhfOnSelectOption = (option: SelectOption<HangarType>) => {
          field.onChange(option.value);
          onSelectOption?.(option);
        };

        return (
          <Select
            {...rest}
            autoComplete
            ref={ref}
            value={field.value}
            setValue={setValue}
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
      value={search || value}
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

const Hangar = withMemoization({
  Component,
  watchedProps: ['value', 'error', 'helper', 'disabled', 'revisionId'],
}) as <T extends FieldValues>(props: MemoizationProps<HangarTypeProps<T>, HTMLTextAreaElement>) => JSX.Element;

export default Hangar;
