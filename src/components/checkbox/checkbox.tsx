import type { LegacyRef } from 'react';

import { Checkbox as MantineCheckbox } from '@mantine/core';

import { withMemoization } from 'utils';

import CheckboxStyles from './checkbox-styles';

import type { CheckboxProps as MantineCheckboxProps } from '@mantine/core';
import type { VariantProps } from 'utils';

type CheckboxProps = MantineCheckboxProps & VariantProps<typeof CheckboxStyles>;

function Component(props: CheckboxProps, ref: LegacyRef<HTMLInputElement>) {
  const { classNames, ...rest } = props;

  return (
    <MantineCheckbox
      classNames={{
        input: CheckboxStyles(),
        ...classNames,
      }}
      {...rest}
      ref={ref}
    />
  );
}

const Checkbox = withMemoization({ Component, watchedProps: ['checked', 'disabled', 'onChange'] });

export default Checkbox;
