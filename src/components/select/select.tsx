import { useRef, useState } from 'react';
import type { ChangeEvent, ForwardedRef, KeyboardEvent } from 'react';

import { Popover, Stack } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { LuChevronDown, LuX } from 'react-icons/lu';

import Loader from 'components/loader';
import { emptyArray, withMemoization } from 'utils';

import Input from '../input';

import SelectStyles from './select-styles';

import type { SelectProps } from './select-types';
import type { MemoizationProps } from 'utils';

const { arrow, dropdown, option: optionStyle, empty, disablePointer, optionContainer } = SelectStyles();

function Component<TData>(props: SelectProps<TData>, ref: ForwardedRef<HTMLTextAreaElement>) {
  const {
    size = 'large',
    value = '',
    setValue,
    autoComplete = false,
    options: data = emptyArray,
    selectedOption,
    onSelectOption,
    loading,
    labelFn,
    disabled,
    optionClassName,
    defaultEndAdornment = false,
    withinPortal = false,
    ...restOfProps
  } = props;

  const { t } = useTranslation();

  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const disablePointerEvents = value || autoComplete ? undefined : disablePointer();

  const onInputClick = () => {
    if (disabled) {
      return;
    }

    setOpen((prev) => !prev);
  };

  const onInputChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setValue?.(event.target.value);

    if (event.target.value.trim() !== '' && autoComplete && !open) {
      setOpen(true);
    }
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
    setValue?.('');
    onSelectOption?.({ name: '', value: '' });
  };

  const onEntered = () => {
    const selected = dropdownRef.current?.querySelector<HTMLButtonElement>('button[aria-selected="true"]');

    if (selected) {
      selected.focus();
    }
  };

  const renderClearButton = (
    <button type="button" onClick={onClear}>
      <LuX size={24} />
    </button>
  );

  const endAdornment = () => {
    if (disabled) {
      return null;
    }

    if (autoComplete) {
      return value ? renderClearButton : undefined;
    }

    if (defaultEndAdornment) {
      return <LuChevronDown size={20} className={arrow({ open })} />;
    }

    return value ? renderClearButton : <LuChevronDown size={24} className={arrow({ open })} />;
  };

  return (
    <Popover
      withinPortal={withinPortal}
      middlewares={{ flip: false }}
      offset={{
        crossAxis: 16,
        mainAxis: 4,
      }}
      width="target"
      opened={open && (autoComplete ? Boolean(value) : true)}
      onChange={onChange}
      transitionProps={{
        duration: 1,
        onEntered,
      }}
      zIndex={350}
      trapFocus={!autoComplete}>
      <Popover.Target>
        <Input
          disabled={disabled}
          size={size}
          value={value}
          readOnly={!autoComplete}
          onChange={onInputChange}
          containerProps={{ onClick: onInputClick, onKeyDown }}
          startAdornment={selectedOption?.meta?.optionStartAdornment || undefined}
          endAdornment={loading ? <Loader /> : endAdornment()}
          inputContainerProps={{ className: disablePointerEvents }}
          startAdornmentProps={{ className: '[&_img]:size-6' }}
          labelProps={{ className: disablePointerEvents }}
          {...restOfProps}
          ref={ref}
        />
      </Popover.Target>

      <Popover.Dropdown className={dropdown()} ref={dropdownRef}>
        {data.length > 0 ? (
          data.map((option) => {
            const onClick = () => {
              onSelectOption?.(option);
              setValue?.(labelFn?.(option) || option.name);
              setOpen(false);
            };

            const selected = option.value === value;

            return (
              <button
                type="button"
                key={labelFn?.(option) || option.value}
                onClick={onClick}
                className={optionStyle({ class: optionClassName })}
                aria-selected={selected}
                value={option.value}>
                {option.meta?.optionStartAdornment ? (
                  <Stack className={optionContainer()}>
                    <span>{option.meta.optionStartAdornment}</span>

                    <span>{labelFn?.(option) || option.name}</span>
                  </Stack>
                ) : (
                  labelFn?.(option) || option.name
                )}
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
}) as <TData>(props: MemoizationProps<SelectProps<TData>, HTMLTextAreaElement>) => JSX.Element;

export default Select;
