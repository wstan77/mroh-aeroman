import type { LegacyRef } from 'react';

import { Tooltip as MantineTooltip } from '@mantine/core';

import { withMemoization } from 'utils';

import TooltipStyles from './tooltip-styles';

import type { TooltipProps as MantineTooltipProps } from '@mantine/core';
import type { VariantProps } from 'utils';

type TooltipProps = MantineTooltipProps & VariantProps<typeof TooltipStyles>;

function Component(props: TooltipProps, ref: LegacyRef<HTMLDivElement>) {
  const { children, variant, ...rest } = props;

  return (
    <MantineTooltip classNames={{ tooltip: TooltipStyles({ variant }) }} {...rest} ref={ref}>
      {children}
    </MantineTooltip>
  );
}

const Tooltip = withMemoization({ Component, watchedProps: ['children'] });

export default Tooltip;
