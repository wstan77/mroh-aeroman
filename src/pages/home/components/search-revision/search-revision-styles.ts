import { tv } from 'utils';

export const containerStyles = tv({
  base: 'container',
});

export const titleStyles = tv({
  base: 'mb-4 text-heading-h5',
});

export const inputMainContainerStyles = tv({
  base: 'flex gap-4',
});

export const inputStyles = tv({
  base: 'mb-4 w-full max-w-[720px]',
});

export const inputContainerStyles = tv({
  base: 'rounded-3xl focus:outline-gray-50',
  variants: {
    isOpen: {
      true: 'rounded-b-none outline-gray-50 hover:outline-gray-50',
    },
  },
});

export const listItemStyles = tv({
  base: 'cursor-pointer break-all rounded-none border-b border-gray-200 px-2 py-4 text-body-s-regular hover:bg-gray-100',
});

export const seeAllResultsStyles = tv({
  base: 'text-sm cursor-pointer px-2 py-4 text-cardinal-600 hover:underline',
});

export const goToRevisionBtnStyles = tv({
  base: 'w-[171px]',
});

export const inputIcon = tv({
  base: 'text-gray-600',
});
