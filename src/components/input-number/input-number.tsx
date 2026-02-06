import type { ChangeEvent, ForwardedRef, KeyboardEvent } from 'react';

import { withForwardRef } from 'utils';

import Input from '../input/input';

import type { InputNumberProps } from './input-number-types';

function Component(props: InputNumberProps, ref: ForwardedRef<HTMLInputElement | HTMLTextAreaElement>) {
  const { decimals = 2, allowDecimals = true, value, onChange, onKeyDown, ...restProps } = props;
  const regex = /^-?(?:\d+|\d+\.\d*)$/;

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const { key, currentTarget } = event;
    const isControlKey = event.ctrlKey && ['a', 'c', 'v', 'x'].includes(key.toLowerCase());
    let isAllowedKey = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', '-', 'ArrowLeft', 'ArrowRight'].includes(key);

    if (allowDecimals) {
      isAllowedKey = isAllowedKey || key === '.';
    }

    const isDigitKey = key.length === 1 && /\d/.test(key);

    if (isAllowedKey || isControlKey || isDigitKey) {
      const selectionStart = currentTarget.selectionStart ?? 0;
      const dotIndex = currentTarget.value.indexOf('.');

      if (allowDecimals && isDigitKey && dotIndex !== -1 && selectionStart > dotIndex) {
        const decimalsCount = currentTarget.value.length - dotIndex - 1;

        if (decimalsCount >= decimals) {
          event.preventDefault();

          return;
        }
      }

      if (key === '.' && (!allowDecimals || currentTarget.value.includes(key))) {
        event.preventDefault();

        return;
      }

      if (key === '-' && (currentTarget.selectionStart !== 0 || currentTarget.value.includes('-'))) {
        event.preventDefault();

        return;
      }

      onKeyDown?.(event);

      return;
    }

    event.preventDefault();
  };

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = event.target.value.replace(',', '.');

    if (!newValue) {
      onChange?.(event);

      return;
    }

    if (!regex.test(newValue)) {
      return;
    }

    const [, decimalPart] = newValue.split('.');

    if (decimalPart?.length > decimals) {
      return;
    }

    const numValue = Number(newValue);

    if (Number.isNaN(numValue)) {
      return;
    }

    onChange?.(event);
  };

  return (
    <Input
      {...restProps}
      ref={ref as ForwardedRef<HTMLTextAreaElement>}
      inputMode="decimal"
      value={value}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      type="string"
    />
  );
}

Component.displayName = 'NumericInput';

const InputNumber = withForwardRef(Component);

export default InputNumber;
