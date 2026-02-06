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
import type { LineSearch } from 'types';
import type { MemoizationProps } from 'utils';

type FleetTypeProps<T extends FieldValues> = Omit<SelectProps<LineSearch>, 'options'> & {
  controller?: UseControllerProps<T>;
  revisionId: string;
  opCoId?: string;
  hangarId?: string;
};

function Component<T extends FieldValues>(props: FleetTypeProps<T>, ref: ForwardedRef<HTMLTextAreaElement>) {
  const { value, controller, error: errorByProp, helper, onSelectOption, opCoId, hangarId, revisionId, ...rest } = props;

  const [search, setSearch] = useState<string>(value ?? '');
  const [searchQuery, setSearchQuery] = useState<string>(value ?? '');
  const [options, setOptions] = useState<SelectOption<LineSearch>[]>([]);
  const debouncedSetSearchQuery = useDebounce(setSearchQuery, 500);

  const { isFetching } = useReactQuery<LineSearch[]>({
    url: PARAMETERS.REVISIONS.BY_ID.LINE.FIND(revisionId),
    searchParams: {
      searchText: searchQuery,
      opCoId,
      hangarId,
      active: true,
    },
    onSuccess: (response) => {
      if (response.data) {
        const completeOptions = response.data.map((item) => ({
          name: `${String(item.hangarName)} - ${String(item.lineName)}`,
          value: item.id,
          data: item,
        }));

        setOptions(completeOptions);
      }
    },
    onError: () => {
      setOptions([]);
    },
    enabled: searchQueryEnabler<LineSearch>({ searchQuery, options }),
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

        const rhfOnSelectOption = (option: SelectOption<LineSearch>) => {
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

const Line = withMemoization({ Component, watchedProps: ['value', 'error', 'helper'] }) as <T extends FieldValues>(
  props: MemoizationProps<FleetTypeProps<T>, HTMLTextAreaElement>,
) => JSX.Element;

export default Line;
