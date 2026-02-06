import { tv } from 'utils';

const PopoverStyles = tv({
  slots: {
    target: 'rounded-full px-3 py-1.5 text-button-small',
    dropdown: 'bg-white shadow',
  },
  variants: {
    variant: {
      primary: {
        target:
          'hover: border border-gray-400 bg-white text-gray-900 hover:bg-neutral-200 disabled:border-gray-200 disabled:text-gray-300 aria-expanded:border-cardinal-700 aria-expanded:text-cardinal-700',
        dropdown: 'rounded-md p-6',
      },
      'table-actions-trigger': {
        target:
          'group border-none p-2.5 hover:bg-cardinal-50 hover:text-cardinal-500 aria-expanded:bg-cardinal-100 aria-expanded:text-cardinal-700',
        dropdown: 'rounded p-0',
      },
    },
  },
  defaultVariants: {
    variant: 'primary',
  },
});

export default PopoverStyles;
