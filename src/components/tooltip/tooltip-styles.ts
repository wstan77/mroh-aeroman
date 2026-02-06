import { tv } from 'utils';

const TooltipStyles = tv({
  base: 'p-1 shadow-below-elevation-10',
  variants: {
    variant: {
      default: 'bg-neutral-100 text-gray-950',
      error: 'bg-white text-cardinal-600',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

export default TooltipStyles;
