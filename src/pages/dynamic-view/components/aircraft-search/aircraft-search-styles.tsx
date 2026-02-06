import { tv } from 'utils';

export const inputContainerStyles = tv({
  base: 'min-w-[227px] rounded-3xl p-2 focus:outline-gray-50',
  variants: {
    isOpen: {
      true: 'rounded-b-none outline-gray-50 hover:outline-gray-50',
    },
  },
});

export const inputIcon = tv({
  base: 'text-gray-600',
});

export const listItemStyles = tv({
  base: 'cursor-pointer rounded-none border-b border-gray-200 px-2 py-4 text-caption-regular text-gray-500 hover:bg-gray-100',
});

export const listStyles = tv({ base: 'h-auto overflow-x-auto [max-height:160px]' });

export const inputStyles = tv({ base: 'text-gray-500' });
