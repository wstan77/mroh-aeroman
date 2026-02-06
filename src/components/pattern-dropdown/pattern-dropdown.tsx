import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, ForwardedRef, KeyboardEvent } from 'react';

import { Popover } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { LuChevronDown, LuX } from 'react-icons/lu';

import { emptyArray, withMemoization } from 'utils';

import Input from '../input';

import PatternStyles from './pattern-dropdown-styles';

import type { PatternDropdownProps } from './pattern-dropdown-types';

const { arrow, dropdown, option: optionStyle, empty, disablePointer, content, patternTitle, patternImage } = PatternStyles();

function Component<TData>(props: PatternDropdownProps<TData>, ref: ForwardedRef<HTMLTextAreaElement>) {
  const {
    value = '',
    size = 'large',
    autoComplete = false,
    options: data = emptyArray,
    onSelectOption,
    onFocus,
    onBlur,
    ...restOfProps
  } = props;

  const { t } = useTranslation();

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const dropdownRef = useRef<HTMLDivElement>(null);

  const disablePointerEvents = value || autoComplete ? undefined : disablePointer();

  const onInputClick = () => {
    setOpen((prev) => !prev);
  };

  const onInputChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setSearch(event.target.value);
  };

  const onChange = (state: boolean) => {
    setOpen(state);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const { key, target } = event;
    const { tagName } = target as HTMLElement;

    if ((key === 'Enter' || key === ' ') && tagName !== 'BUTTON') {
      event.preventDefault();
      setOpen(true);
    }

    if (key === 'Tab') {
      dropdownRef.current?.focus();
    }
  };

  const onClear = () => {
    setSearch('');
    onSelectOption?.({ name: '', value: '', id: '', imageUrl: '' });
  };

  const onEntered = () => {
    const selected = dropdownRef.current?.querySelector<HTMLButtonElement>('button[aria-selected="true"]');

    window.dispatchEvent(new Event('resize'));
    window.dispatchEvent(new Event('scroll'));

    if (selected) {
      selected.focus();
    }
  };

  const options = autoComplete ? data.filter((option) => option.name.toLowerCase().includes(search.toLowerCase())) : data;

  useEffect(() => {
    if (!search) {
      const selected = options.find((option) => option.value === value);

      setSearch(selected?.name ?? '');
    }
  }, [value, options, search]);

  useEffect(() => {
    if (open) {
      onFocus?.();

      return;
    }

    onBlur?.();
  }, [open, onBlur, onFocus]);

  return (
    <Popover
      offset={{
        crossAxis: 16,
        mainAxis: 4,
      }}
      withinPortal={false}
      width="target"
      opened={open}
      onChange={onChange}
      transitionProps={{
        duration: 1,
        onEntered,
      }}
      zIndex={350}
      middlewares={{ flip: false }}
      trapFocus={!autoComplete}>
      <Popover.Target>
        <Input
          size={size}
          value={search}
          readOnly={!autoComplete}
          label={t('components.pattern.label')}
          onChange={onInputChange}
          containerProps={{ onClick: onInputClick, onKeyDown }}
          endAdornment={
            value ? (
              <button type="button" onClick={onClear}>
                <LuX size={24} />
              </button>
            ) : (
              <LuChevronDown size={24} className={arrow({ open })} />
            )
          }
          inputContainerProps={{ className: disablePointerEvents }}
          labelProps={{ className: disablePointerEvents }}
          {...restOfProps}
          ref={ref}
        />
      </Popover.Target>

      <Popover.Dropdown className={dropdown()} ref={dropdownRef}>
        {options.length > 0 && <p className={patternTitle()}>Select Pattern</p>}

        <div className={`${content()} custom-scrollbar`}>
          {options.length > 0 ? (
            options.map((option) => {
              const onClick = () => {
                onSelectOption?.(option);
                setSearch(option.name);
                setOpen(false);
              };

              const selected = option.value === value;

              return (
                <button
                  type="button"
                  key={option.id}
                  onClick={onClick}
                  className={optionStyle()}
                  aria-selected={selected}
                  value={option.id}>
                  <img src={option.imageUrl} alt={option.name} className={patternImage()} />
                </button>
              );
            })
          ) : (
            <div className={empty()}>{t('components.pattern.empty')}</div>
          )}
        </div>
      </Popover.Dropdown>
    </Popover>
  );
}

const PatternDropdown = withMemoization({ Component, watchedProps: ['value', 'options', 'error', 'helper'] });

export default PatternDropdown;
