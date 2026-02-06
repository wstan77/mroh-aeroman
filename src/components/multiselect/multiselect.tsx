import { useState } from 'react';

import { Popover } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { LuChevronDown } from 'react-icons/lu';

import Button from 'components/button';
import Checkbox from 'components/checkbox';
import { emptyArray, withMemoization } from 'utils';

import Input from '../input';

import SelectStyles from './multiselect-styles';

import type { MultiSelectProps } from './multiselect-types';
import type { MemoizationProps } from 'utils';

const {
  arrow,
  dropdown,
  empty,
  dropdownContent,
  dropdownHeader,
  toggleSelectionButton,
  selectionCountText,
  dropdownList,
  checkboxLabel,
  checkboxBody,
} = SelectStyles();

function Component<TData>(props: MultiSelectProps<TData>) {
  const {
    options: data = emptyArray,
    values = emptyArray,
    placeholder,
    onCheckOption,
    onUncheckOption,
    label,
    disabled = false,
  } = props;
  const isAllOptionSelected = data.length === values.length;

  const [open, setOpen] = useState(false);

  const { t } = useTranslation();

  const onChange = (state: boolean) => {
    setOpen(state);
  };

  const onInputClick = () => {
    if (disabled) {
      return;
    }

    setOpen(!open);
  };

  const onToggleAllSelections = () => {
    if (isAllOptionSelected) {
      for (let i = values.length - 1; i >= 0; i--) {
        const option = values[i];

        onUncheckOption(option.value);
      }
    } else {
      for (const option of data) {
        const alreadyChecked = values.some((val) => val.value === option.value);

        if (!alreadyChecked) {
          onCheckOption(option);
        }
      }
    }
  };

  return (
    <Popover
      position="bottom"
      offset={{
        crossAxis: 16,
        mainAxis: 4,
      }}
      disabled={disabled}
      width="target"
      opened={open}
      onChange={onChange}
      transitionProps={{
        duration: 1,
      }}
      zIndex={350}>
      <Popover.Target>
        <Input
          label={label}
          disabled={disabled}
          readOnly
          size="large"
          placeholder={placeholder}
          containerProps={{ onClick: onInputClick }}
          endAdornment={<LuChevronDown size={24} className={arrow({ open })} />}
        />
      </Popover.Target>

      <Popover.Dropdown className={dropdown()}>
        {data.length > 0 ? (
          <div className={dropdownContent()}>
            <div className={dropdownHeader()}>
              <Button
                variant="no-style"
                className={toggleSelectionButton()}
                onClick={onToggleAllSelections}
                disabled={disabled}>
                {t(isAllOptionSelected ? 'utils.common.deselect-all' : 'utils.common.select-all')}
              </Button>

              <h3 className={selectionCountText()}>
                {t('components.multiselect.hint', { count: values.length, placeholder })}
              </h3>
            </div>

            <div className={dropdownList()}>
              {data.map((option) => {
                const isChecked = values.some((value) => value.value === option.value);

                return (
                  <Checkbox
                    checked={isChecked}
                    value={option.value}
                    key={option.value}
                    classNames={{ label: checkboxLabel(), body: checkboxBody() }}
                    label={option.name}
                    onChange={(e) => {
                      if (e.target.checked) {
                        onCheckOption(option);

                        return;
                      }

                      onUncheckOption(option.value);
                    }}
                  />
                );
              })}
            </div>
          </div>
        ) : (
          <div className={empty()}>{t('components.select.empty')}</div>
        )}
      </Popover.Dropdown>
    </Popover>
  );
}

const MultiSelect = withMemoization({ Component, watchedProps: ['options', 'values'] }) as <TData>(
  props: MemoizationProps<MultiSelectProps<TData>, HTMLTextAreaElement>,
) => JSX.Element;

export default MultiSelect;
