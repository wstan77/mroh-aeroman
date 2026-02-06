import { useEffect, useId, useRef, useState } from 'react';
import type { ChangeEvent, ForwardedRef } from 'react';

import { withForwardRef } from 'utils';

import styles from './input-styles';

import type { InputProps } from './input-types';

function Component(props: InputProps, ref: ForwardedRef<HTMLTextAreaElement>) {
  const {
    id,
    type,
    size,
    name,
    error,
    value,
    resize,
    loading,
    inputRef,
    required,
    className,
    labelProps,
    helperProps,
    endAdornment,
    sideAdornment,
    startAdornment,
    containerProps,
    endAdornmentProps,
    sideContainerProps,
    startAdornmentProps,
    inputContainerProps,
    fixedHeightWithHelperText,
    rows = 1,
    label: labelProp,
    helper: helperProp,
    disabled: disabledProp,
    nowhitespaces,
    uppercase,
    firstLetterCapitalized,
    noDecimals,
    endMask,
    onChange,
    ...restOfProps
  } = props;

  const idByUseId = useId().replaceAll(/\W+/g, '');

  const htmlFor = id || name || idByUseId;
  const disabled = disabledProp || loading;
  const hasValue = value !== undefined && value !== null && String(value).length > 0 && !disabled;
  const isTextarea = rows > 1;
  const Element = isTextarea ? 'textarea' : 'input';

  const { input, helper, label, container, adornment, labelRequired, inputContainer, sideContainer, endMaskContainer } = styles(
    {
      disabled,
      error,
      loading,
      resize,
      size,
    },
  );
  // IMPORTANT: type == string is for support label animation for input number
  const labelOverrideClasses = [
    hasValue || startAdornment || restOfProps.placeholder || (type !== undefined && type !== 'string')
      ? styles.slots.labelAsFieldset
      : '',
  ].filter(Boolean);

  const inputTextMeasureRef = useRef<HTMLSpanElement>(null);
  const localInputRef = useRef<(HTMLInputElement & HTMLTextAreaElement) | null>(null);
  const caretPositionRef = useRef<number | null>(null);

  const [textWidth, setTextWidth] = useState(0);

  useEffect(() => {
    if (localInputRef.current && caretPositionRef.current !== null) {
      const pos = caretPositionRef.current;

      try {
        localInputRef.current.setSelectionRange(pos, pos);
      } catch {
        localInputRef.current.blur();
      }

      caretPositionRef.current = null;
    }

    if (inputTextMeasureRef.current) {
      inputTextMeasureRef.current.textContent = String(value ?? '');
      setTextWidth(inputTextMeasureRef.current.offsetWidth);
    }
  }, [value]);

  const handleChange = (event: ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => {
    let newValue = event.target.value;
    const input = event.target;
    const selectionStart = input.selectionStart;

    if (inputTextMeasureRef.current) {
      inputTextMeasureRef.current.textContent = newValue;
      setTextWidth(inputTextMeasureRef.current.offsetWidth);
    }

    if (nowhitespaces) {
      const beforeCaret = input.value.slice(0, selectionStart ?? 0);
      const spacesBeforeCaret = beforeCaret.match(/\s/g)?.length ?? 0;

      newValue = newValue.replace(/\s+/g, '');

      if (selectionStart !== null) {
        caretPositionRef.current = selectionStart - spacesBeforeCaret;
      }
    }

    if (uppercase) {
      newValue = newValue.toUpperCase();
    }

    if (firstLetterCapitalized) {
      newValue = newValue.charAt(0).toUpperCase() + newValue.slice(1).toLowerCase();
    }

    if (newValue !== input.value && selectionStart !== null && caretPositionRef.current === null) {
      const prevValueLength = typeof value === 'string' || Array.isArray(value) ? value.length : String(value ?? '').length;
      const lengthDiff = newValue.length - prevValueLength;
      const newCaretPosition = selectionStart + lengthDiff;

      caretPositionRef.current = Math.max(0, newCaretPosition - 1);
    }

    event.target.value = newValue;

    onChange?.(event);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement & HTMLTextAreaElement>) => {
    if (type === 'number' && noDecimals) {
      const blockedKeys = ['e', 'E', '.', ',', '+', '-'];

      if (blockedKeys.includes(event.key)) {
        event.preventDefault();

        return;
      }
    }

    if (nowhitespaces && event.key === ' ') {
      event.preventDefault();

      return;
    }

    if (restOfProps.onKeyDown) {
      restOfProps.onKeyDown(event);
    }
  };

  return (
    <div {...containerProps} className={container({ className })} ref={ref as ForwardedRef<HTMLDivElement>}>
      {labelProp ? (
        <label
          htmlFor={htmlFor}
          {...labelProps}
          className={label({ className: [labelOverrideClasses, labelProps?.className] })}>
          {labelProp}

          {required ? <span className={labelRequired()}>*</span> : undefined}
        </label>
      ) : undefined}

      <div {...inputContainerProps} className={inputContainer({ className: inputContainerProps?.className })}>
        {startAdornment ? (
          <div {...endAdornmentProps} className={adornment({ className: startAdornmentProps?.className })}>
            {startAdornment}
          </div>
        ) : undefined}

        <div {...sideContainerProps} className={sideContainer({ className: sideContainerProps?.className })}>
          {sideAdornment}

          <Element
            name={name}
            id={htmlFor}
            value={value}
            disabled={disabled}
            required={required}
            aria-label={typeof labelProp === 'string' ? labelProp : undefined}
            className={input()}
            autoComplete="off"
            rows={rows}
            type={type}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            {...(restOfProps as ForwardedRef<HTMLInputElement>)}
            ref={(instance: (HTMLTextAreaElement & HTMLInputElement) | null) => {
              if (typeof inputRef === 'function') {
                inputRef(instance);
              } else if (inputRef && 'current' in inputRef) {
                inputRef.current = instance;
              }

              (localInputRef as React.MutableRefObject<(HTMLInputElement & HTMLTextAreaElement) | null>).current = instance;
            }}
          />

          {endMask && value !== undefined && value !== null && value !== '' && (
            <>
              <span className={endMaskContainer()} style={{ left: `${textWidth + 4}px` }}>
                {endMask}
              </span>

              <span
                ref={inputTextMeasureRef}
                className="font-inherit text-base invisible absolute whitespace-pre"
                style={{ whiteSpace: 'pre', visibility: 'hidden', position: 'absolute' }}>
                {value}
              </span>
            </>
          )}
        </div>

        {endAdornment ? (
          <div {...endAdornmentProps} className={adornment({ className: endAdornmentProps?.className })}>
            {endAdornment}
          </div>
        ) : undefined}
      </div>

      {helperProp || fixedHeightWithHelperText ? (
        <div {...helperProps} className={helper({ className: helperProps?.className })}>
          {helperProp}
        </div>
      ) : undefined}
    </div>
  );
}

Component.displayName = 'Input';

const Input = withForwardRef(Component);

export default Input;
