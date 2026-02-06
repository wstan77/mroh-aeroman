import { useRef, useState } from 'react';
import type { ChangeEvent, ForwardedRef, KeyboardEvent } from 'react';

import { Popover } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { LuChevronDown, LuX } from 'react-icons/lu';

import Checkbox from 'components/checkbox';
import Loader from 'components/loader';
import { emptyArray, withMemoization } from 'utils';

import Input from '../input';

import SelectStyles from './select-styles';

import type { SelectMultipleProps, SelectOption } from './select-types';
import type { MemoizationProps } from 'utils';

const { arrow, dropdown, option: optionStyle, empty, disablePointer } = SelectStyles();

function Component<TData>(props: SelectMultipleProps<TData>, ref: ForwardedRef<HTMLTextAreaElement>) {
  const {
    size = 'large',
    value = emptyArray,
    setValue,
    autoComplete = false,
    options: data = emptyArray,
    onSelectOption,
    loading,
    placeholder,
    onClearAll,
    transformOptionName,
    onInputChange: onInputChangeFn,
    popoverProps,
    ...restOfProps
  } = props;

  const { t } = useTranslation();

  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState<string>('');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null);

  const disablePointerEvents = value || autoComplete ? undefined : disablePointer();

  const onInputClick = () => {
    setOpen(true);
  };

  const onInputChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(event.target.value);
    onInputChangeFn?.(event.target.value);
  };

  const onChange = (state: boolean) => {
    setOpen(state);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const { key, target } = event;
    const { tagName } = target as HTMLElement;

    if (tagName === 'INPUT' && key === ' ') {
      return;
    }

    if ((key === 'Enter' || key === ' ') && tagName !== 'BUTTON') {
      event.preventDefault();
      setOpen(true);
    }

    if (key === 'Tab') {
      dropdownRef.current?.focus();
    }
  };

  const onClear = () => {
    setValue?.([]);
    setInputValue('');
    onClearAll?.();
  };

  const onEntered = () => {
    const selected = dropdownRef.current?.querySelector<HTMLButtonElement>('button[aria-selected="true"]');

    if (selected && !autoComplete) {
      selected.focus();
    }
  };

  const renderClearButton = (
    <button type="button" onClick={onClear} className="flex shrink-0">
      <LuX size={24} />
    </button>
  );

  const removeItem = (item: SelectOption<TData>) => {
    setValue?.(value?.filter?.((i) => i.value !== item.value));
  };

  const sideAdornment = () => {
    return Array.isArray(value)
      ? value.map((item) => {
          const onChipClick = () => {
            removeItem(item);
          };

          return (
            <div
              title={item.name}
              key={item.name}
              className="flex max-w-32 gap-1 rounded-lg bg-gray-200 px-2 py-1 text-caption-bold">
              <div className="line-clamp-1 text-left">{transformOptionName?.(item) || item.name}</div>

              <button type="button" onClick={onChipClick} className="flex shrink-0">
                <LuX size={16} />
              </button>
            </div>
          );
        })
      : undefined;
  };

  const endAdornment = () => {
    if (autoComplete) {
      return value?.length > 0 ? renderClearButton : undefined;
    }

    return value?.length > 0 ? renderClearButton : <LuChevronDown size={24} className={arrow({ open })} />;
  };

  return (
    <Popover
      offset={{
        crossAxis: 16,
        mainAxis: 4,
      }}
      width="target"
      opened={open}
      onChange={onChange}
      transitionProps={{
        duration: 1,
        onEntered,
      }}
      zIndex={350}
      trapFocus={!autoComplete}
      {...popoverProps}>
      <Popover.Target>
        <Input
          size={size}
          value={inputValue}
          readOnly={!autoComplete}
          onChange={onInputChange}
          containerProps={{ onClick: onInputClick, onKeyDown }}
          endAdornment={loading ? <Loader /> : endAdornment()}
          sideAdornment={sideAdornment()}
          inputContainerProps={{ className: [disablePointerEvents].filter(Boolean).join(' ') }}
          labelProps={{ className: disablePointerEvents }}
          placeholder={value ? undefined : placeholder}
          {...restOfProps}
          ref={ref}
          inputRef={inputRef}
          className="[&_input]:w-[unset] [&_input]:min-w-16 [&_input]:flex-1"
        />
      </Popover.Target>

      <Popover.Dropdown className={dropdown()} ref={dropdownRef} __size="large">
        {data.length > 0 ? (
          data.map((option, index) => {
            const key = `select-option-${index}-${option.value}`;
            const label = transformOptionName?.(option) || option.name;
            const selected = value?.some?.((item) => item.value === option.value);

            const onClick = () => {
              onSelectOption?.(option);
              setInputValue('');

              const internalSelected = value?.filter?.((item) => item.value !== option.value) || [];

              setValue?.(selected ? internalSelected : [...internalSelected, option]);

              requestAnimationFrame(() => {
                inputRef.current?.focus();
                inputRef.current?.scrollIntoView();
              });
            };

            return (
              <button
                type="button"
                key={key}
                onClick={onClick}
                className={optionStyle()}
                aria-selected={selected}
                value={option.value}>
                <Checkbox checked={selected} label={label} readOnly />
              </button>
            );
          })
        ) : (
          <div className={empty()}>{t('components.select.empty')}</div>
        )}
      </Popover.Dropdown>
    </Popover>
  );
}

const Select = withMemoization({
  Component,
  watchedProps: ['options', 'value', 'loading', 'error', 'helper', 'disabled'],
}) as <TData>(props: MemoizationProps<SelectMultipleProps<TData>, HTMLTextAreaElement>) => JSX.Element;

export default Select;
