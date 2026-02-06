/* eslint-disable style/operator-linebreak */
import { useRef, useState } from 'react';
import type { ForwardedRef } from 'react';

import { Controller } from 'react-hook-form';
import { LuSearch } from 'react-icons/lu';

import { SelectMultipleChips } from 'components/select';
import { PAGINATION } from 'constants/default';
import { useReactQuery } from 'hooks';
import { withMemoization } from 'utils';

import type { SelectMultipleProps, SelectOption } from 'components/select';
import type { FieldValues, UseControllerProps } from 'react-hook-form';
import type { ApiResponse } from 'types';
import type { MemoizationProps } from 'utils';

type StringKeys<T> = {
  [K in keyof T]-?: T[K] extends string ? K : never;
}[keyof T];

type StringOrNumberKeys<T> = {
  [K in keyof T]-?: T[K] extends string | number ? K : never;
}[keyof T];

type FilterFor<T> = {
  key: keyof T & string;
  value: string | number | boolean | Array<string | number | boolean> | ((fieldValue: unknown, item: T) => boolean);
};

type GenericFetchSelectProps<TForm extends FieldValues, TItem extends object> = Partial<SelectMultipleProps<TItem>> & {
  controller?: UseControllerProps<TForm>;
  url: string;

  labelKey?: StringKeys<TItem>;
  valueKey?: StringOrNumberKeys<TItem>;

  labelSelector?: (item: TItem) => string;
  valueSelector?: (item: TItem) => string | number;

  mapOption?: (item: TItem) => SelectOption<TItem>;
  defaultFlags?: SelectOption<TItem>[];
  filter?: FilterFor<TItem>;
};

function buildOptionMapper<TItem extends object>(opts: {
  mapOption?: (item: TItem) => SelectOption<TItem>;
  labelKey?: StringKeys<TItem>;
  valueKey?: StringOrNumberKeys<TItem>;
  labelSelector?: (item: TItem) => string;
  valueSelector?: (item: TItem) => string | number;
}): (item: TItem) => SelectOption<TItem> {
  if (opts.mapOption) {
    return opts.mapOption;
  }

  const labelKey = opts.labelKey;

  const getLabel: ((i: TItem) => string) | undefined =
    opts.labelSelector ?? (labelKey !== undefined ? (i) => String(i[labelKey]) : undefined);
  const valueKey = opts.valueKey;

  const getValueRaw: ((i: TItem) => unknown) | undefined =
    opts.valueSelector ?? (valueKey !== undefined ? (i) => i[valueKey] : undefined);

  if (!getLabel || !getValueRaw) {
    throw new Error('Search.multiple provide either mapOption OR (labelKey & valueKey) OR (labelSelector & valueSelector).');
  }

  return (item: TItem) => ({
    name: getLabel(item),
    value: String(getValueRaw(item)),
    data: item,
  });
}

function dedupeByValue<T>(arr: SelectOption<T>[]): SelectOption<T>[] {
  const seen = new Set<string>();
  const out: SelectOption<T>[] = [];

  for (const o of arr) {
    const v = String(o.value);

    if (!seen.has(v)) {
      seen.add(v);
      out.push(o);
    }
  }

  return out;
}

function applyFilter<TItem extends object>(items: TItem[], filter?: FilterFor<TItem>): TItem[] {
  if (!filter) {
    return items;
  }

  const { key, value } = filter;

  return items.filter((it) => {
    const fieldValue = (it as any)[key];

    if (typeof value === 'function') {
      return value(fieldValue, it);
    }

    if (Array.isArray(value)) {
      return value.includes(fieldValue as any);
    }

    if (typeof fieldValue === 'string' && typeof value === 'string') {
      return fieldValue.toLowerCase() === value.toLowerCase();
    }

    return fieldValue === (value as any);
  });
}

function Component<TForm extends FieldValues, TItem extends object>(
  props: GenericFetchSelectProps<TForm, TItem>,
  ref: ForwardedRef<HTMLTextAreaElement>,
) {
  const {
    controller,
    error: errorByProp,
    helper,

    url,
    labelKey,
    valueKey,
    labelSelector,
    valueSelector,
    mapOption,
    defaultFlags,
    filter,
    ...selectProps
  } = props;
  const [search, setSearch] = useState('');
  const [options, setOptions] = useState<SelectOption<TItem>[]>(defaultFlags ?? []);

  const selectedMapRef = useRef<Map<string, SelectOption<TItem>>>(new Map());

  const { isFetching, debouncedRequest } = useReactQuery<ApiResponse<TItem>>({
    url,
    searchParams: {
      ...PAGINATION.FIVE_PAGE_SIZE,
      searchText: search,
    },
    onSuccess: (response) => {
      if (response.data) {
        const toOption = buildOptionMapper<TItem>({
          mapOption,
          labelKey,
          valueKey,
          labelSelector,
          valueSelector,
        });

        const filtered = applyFilter<TItem>(response.data.items, filter);

        const incoming = filtered.map(toOption);

        const selectedNow = Array.from(selectedMapRef.current.values());
        const next = dedupeByValue<TItem>([...selectedNow, ...incoming]);

        setOptions(next);
      }
    },
    enabled: false,
  });

  const onClearAll = () => {
    const selectedNow = Array.from(selectedMapRef.current.values());

    setOptions(dedupeByValue(selectedNow));
  };

  const onInputChange = (inputValue: string) => {
    setSearch(inputValue);
    debouncedRequest({ time: 500, listener: inputValue });

    if (!inputValue) {
      onClearAll();
    }
  };

  const renderSelect = (injectedProps: Partial<SelectMultipleProps<TItem>> = {}) => {
    const currentValue =
      (injectedProps.value as SelectOption<TItem>[] | undefined) ??
      (selectProps.value as SelectOption<TItem>[] | undefined) ??
      [];

    const map = new Map<string, SelectOption<TItem>>();

    for (const it of currentValue) {
      map.set(String(it.value), it);
    }

    selectedMapRef.current = map;

    return (
      <SelectMultipleChips<TItem>
        {...(selectProps as SelectMultipleProps<TItem>)}
        {...injectedProps}
        autoComplete
        onInputChange={onInputChange}
        loading={isFetching}
        startAdornment={<LuSearch size={22} />}
        error={errorByProp || injectedProps.error}
        helper={helper ?? injectedProps.helper}
        options={options}
        ref={ref}
        size="large"
      />
    );
  };

  return controller ? (
    <Controller
      {...controller}
      render={({ field, fieldState }) => {
        const { value, onChange, ...restOfField } = field;
        const { error } = fieldState;
        const hasError = Boolean(error);

        return renderSelect({
          ...restOfField,
          value,
          setValue: onChange,
          startAdornment: <LuSearch size={24} className="size-6" />,
          error: hasError || errorByProp,
          helper: hasError ? error?.message : helper,
        });
      }}
    />
  ) : (
    renderSelect()
  );
}

const Multiple = withMemoization({
  Component,
  watchedProps: ['value', 'error', 'helper'],
}) as <TForm extends FieldValues, TItem extends object>(
  props: MemoizationProps<GenericFetchSelectProps<TForm, TItem>, HTMLTextAreaElement>,
) => JSX.Element;

export default Multiple;
