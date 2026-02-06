import { useRef, useState } from 'react';
import type { ChangeEvent, ForwardedRef, KeyboardEvent } from 'react';

import { Popover } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { LuChevronDown, LuX } from 'react-icons/lu';

import Button from 'components/button';
import Checkbox from 'components/checkbox';
import Loader from 'components/loader';
import { emptyArray, withMemoization } from 'utils';

import Input from '../input';

import SelectStyles from './select-styles';

import type { SelectMultipleProps } from './select-types';
import type { MemoizationProps } from 'utils';

// eslint-disable-next-line style/operator-linebreak
const { arrow, dropdown, optionStyle, empty, disablePointer, dropdownHeader, selectionCountText, toggleSelectionButton } =
  SelectStyles();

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
    customSelectPlaceholder,
    onInputChange: onInputChangeFn,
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

  const sideAdornment = () => {
    if (!Array.isArray(value)) {
      return undefined;
    }

    const maxVisible = 2; // default value
    const visibleItems = value.slice(0, maxVisible);
    const remainingCount = value.length - maxVisible;

    return (
      <>
        {visibleItems.map((item) => {
          return (
            <div
              title={item.name}
              key={item.name}
              className="flex w-xxxxl gap-1 rounded-xl bg-gray-200 px-2 py-1 text-caption-bold">
              <div className="line-clamp-1 max-w-[50px] truncate text-left text-[8px]">
                {transformOptionName?.(item) || item.name}
              </div>
            </div>
          );
        })}

        {remainingCount > 0 && (
          <div className="flex min-w-xxxxl gap-1 rounded-xl bg-gray-200 px-2 py-1 text-caption-bold">
            {`+${remainingCount}`}
          </div>
        )}
      </>
    );
  };

  const endAdornment = () => {
    return value?.length > 0 ? renderClearButton : <LuChevronDown size={24} className={arrow({ open })} />;
  };

  const onToggleAllSelections = () => {
    if (!Array.isArray(data) || data.length === 0) {
      return;
    }

    const existing = new Set((Array.isArray(value) ? value : emptyArray).map((val) => val.value));
    const merged = [...(Array.isArray(value) ? value : emptyArray), ...data.filter((option) => !existing.has(option.value))];

    setValue?.(merged);

    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.scrollIntoView();
    });
  };

  const visibleValuesSet = new Set(data.map((option) => option.value));

  const selectedVisibleCount = (Array.isArray(value) ? value : emptyArray).filter((v) => visibleValuesSet.has(v.value)).length;

  const allVisibleSelected = data.length > 0 && selectedVisibleCount === data.length;

  return (
    <Popover
      offset={{
        crossAxis: 16,
        mainAxis: 4,
      }}
      withinPortal={false}
      middlewares={{ flip: false, shift: false }}
      width="target"
      opened={open}
      onChange={onChange}
      transitionProps={{
        duration: 1,
        onEntered,
      }}
      zIndex={350}
      trapFocus={!autoComplete}>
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
          sideContainerProps={{ className: 'flex-nowrap gap-2 w-[183px]' }}
          startAdornmentProps={{ className: 'shrink-0' }}
          labelProps={{ className: disablePointerEvents }}
          placeholder={value ? undefined : placeholder}
          {...restOfProps}
          ref={ref}
          inputRef={inputRef}
          className="[&_input]:w-[unset] [&_input]:min-w-[5px] [&_input]:flex-1"
        />
      </Popover.Target>

      <Popover.Dropdown className={dropdown()} ref={dropdownRef} __size="large">
        {data.length > 0 ? (
          <div className="flex flex-col">
            <div className={dropdownHeader()}>
              <Button
                variant="no-style"
                className={toggleSelectionButton()}
                onClick={onToggleAllSelections}
                disabled={data.length === 0 || allVisibleSelected}>
                {t('utils.common.select-all')}
              </Button>

              <h3 className={selectionCountText()}>
                {t('components.multiselect.hint', { count: value.length, placeholder: customSelectPlaceholder ?? placeholder })}
              </h3>
            </div>

            {data.map((option, index) => {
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
            })}
          </div>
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
