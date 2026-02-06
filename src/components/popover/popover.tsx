import type { PropsWithChildren, ReactNode } from 'react';

import { Popover as MantinePopover } from '@mantine/core';

import Button from 'components/button';

import PopoverStyles from './popover-styles';

import type { PopoverProps as MantinePopoverProps } from '@mantine/core';
import type { ButtonProps } from 'components/button';
import type { VariantProps } from 'utils';

type PopoverProps = PropsWithChildren<{
  TargetProps?: Omit<ButtonProps, 'children'>;
  content?: ReactNode;
  buttonSize?: 'extraSmall' | 'small' | 'medium' | 'large';
}> &
  MantinePopoverProps &
  VariantProps<typeof PopoverStyles>;

function Popover(props: PopoverProps) {
  const { children, variant, TargetProps, disabled, content, buttonSize, ...rest } = props;
  const { className: ButtonClassName, ...restOfButtonProps } = TargetProps || {};

  const { target, dropdown } = PopoverStyles({ variant });

  return (
    <MantinePopover position="bottom-start" disabled={disabled} zIndex={298} {...rest}>
      <MantinePopover.Target>
        <Button
          size={buttonSize ?? 'medium'}
          variant={TargetProps?.variant ?? 'no-style'}
          className={target({ className: ButtonClassName })}
          {...restOfButtonProps}
          disabled={disabled}>
          {children}
        </Button>
      </MantinePopover.Target>

      <MantinePopover.Dropdown className={dropdown()}>{content}</MantinePopover.Dropdown>
    </MantinePopover>
  );
}

export default Popover;
