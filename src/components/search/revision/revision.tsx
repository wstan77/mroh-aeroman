import { useState } from 'react';
import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';
import { LuSearch } from 'react-icons/lu';

import { Select } from 'components/select';
import { PAGINATION } from 'constants/default';
import { REVISIONS } from 'constants/endpoints';
import { useReactQuery } from 'hooks';
import { withMemoization } from 'utils';

import type { SelectOption, SelectProps } from 'components/select';
import type { FieldValues, UseControllerProps } from 'react-hook-form';
import type { ApiResponse, Revision as RevisionType } from 'types';
import type { MemoizationProps } from 'utils';

type RevisionProps<T extends FieldValues> = Omit<SelectProps<RevisionType>, 'options'> & {
  controller?: UseControllerProps<T>;
  opCoIds?: string[];
};

function Component<T extends FieldValues>(props: RevisionProps<T>, ref: ForwardedRef<HTMLTextAreaElement>) {
  const { value, controller, error: errorByProp, helper, onSelectOption, opCoIds, ...rest } = props;

  const [searchText, setSearchText] = useState(value ?? '');
  const [options, setOptions] = useState<SelectOption<RevisionType>[]>([]);

  const { isFetching, debouncedRequest } = useReactQuery<ApiResponse<RevisionType>>({
    url: REVISIONS.INDEX,
    searchParams: {
      ...PAGINATION.FIVE_PAGE_SIZE,
      searchText,
      opCoIds,
    },
    onSuccess: (response) => {
      if (response.data) {
        setOptions(
          response.data.items.map((item) => ({
            name: item.revisionName,
            value: item.revisionId,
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
        const rhfOnSelectOption = (option: SelectOption<RevisionType>) => {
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

const Revision = withMemoization({ Component, watchedProps: ['value', 'error', 'helper', 'opCoIds'] }) as <
  T extends FieldValues,
>(
  props: MemoizationProps<RevisionProps<T>, HTMLTextAreaElement>,
) => JSX.Element;

export default Revision;
