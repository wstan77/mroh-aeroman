import { tv } from 'utils';

const ChipStyles = tv({
  base: 'inline-flex items-center gap-3 px-2 py-1.5 [&_svg]:size-[18px]',

  variants: {
    variant: {
      primary:
        'rounded-full bg-cardinal-50 text-cardinal-600 hover:bg-cardinal-100 active:bg-cardinal-200 aria-disabled:bg-gray-50 aria-disabled:text-gray-300',
    },
  },
  defaultVariants: {
    variant: 'primary',
  },
});

export default ChipStyles;
