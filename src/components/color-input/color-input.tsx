import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { ForwardedRef } from 'react';

import { ColorSwatch, ColorInput as MantineColorInput } from '@mantine/core';

import { withForwardRef } from 'utils';

import { ColorInputStyles, ColorSwatchStyles } from './color-input-styles';

import type { ColorInputProps as MantineColorInputProps } from '@mantine/core';

export type ColorInputProps = MantineColorInputProps;

const { wrapper, input, dropdown, errorStyle, customLabel } = ColorInputStyles();

function Component(props: ColorInputProps, ref: ForwardedRef<HTMLInputElement>) {
  const { className, placeholder = 'pick a color', value = '', error, ...rest } = props;
  const [inputWidth, setInputWidth] = useState<number | undefined>(undefined);
  const internalRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => internalRef.current as HTMLInputElement, []);

  useEffect(() => {
    if (internalRef.current) {
      setInputWidth(internalRef.current.offsetWidth);
    }
  }, []);

  return (
    <MantineColorInput
      popoverProps={{ zIndex: 350 }}
      ref={internalRef}
      withPreview={false}
      value={value.toUpperCase()}
      classNames={{
        wrapper: wrapper(),
        input: input(),
        dropdown: dropdown(),
        error: errorStyle(),
        label: customLabel(),
      }}
      styles={{ dropdown: { width: inputWidth } }}
      placeholder={placeholder}
      data-error={Boolean(error)}
      error={error}
      rightSection={<ColorSwatch color={value} className={ColorSwatchStyles()} />}
      {...rest}
    />
  );
}

const ColorInput = withForwardRef(Component);

export default ColorInput;
