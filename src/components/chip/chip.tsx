import type { ForwardedRef, HTMLAttributes, MouseEventHandler } from 'react';

import { withForwardRef } from 'utils';

import ChipStyles from './chip-styles';

import type { VariantProps } from 'utils';

type ChipProps = VariantProps<typeof ChipStyles> &
  Omit<HTMLAttributes<HTMLDivElement>, 'onClick'> & {
    startAdornment?: React.ReactNode;
    endAdornment?: React.ReactNode;
    onClick?: MouseEventHandler<HTMLButtonElement>;
  };

function Component(props: ChipProps, ref: ForwardedRef<HTMLDivElement>) {
  const { className, startAdornment, endAdornment, children, variant, onClick, ...rest } = props;

  return (
    <div className={ChipStyles({ className, variant })} {...rest} ref={ref}>
      {startAdornment}

      {children}

      {endAdornment ? (
        <button type="button" onClick={onClick}>
          {endAdornment}
        </button>
      ) : undefined}
    </div>
  );
}

const Chip = withForwardRef(Component);

export default Chip;
