import { tv } from 'utils';

const inputStyles = tv({
  slots: {
    adornment: 'flex items-center justify-center fill-inherit text-inherit',
    container: 'group relative flex flex-col text-gray-950',
    helper: 'text-start text-body-xxs-regular leading-5 text-inherit',
    input: 'w-full text-ellipsis bg-transparent leading-6 text-inherit placeholder-gray-200 outline-none disabled:opacity-50',
    inputContainer: [
      'flex items-center gap-2 rounded-lg bg-white',
      'outline outline-1 outline-gray-400 hover:outline-gray-500',
      'group-focus-within:outline-2 group-focus-within:-outline-offset-2',
    ],
    label: [
      'text-inherit transition-all duration-100 ease-in-out',
      'absolute left-4 top-5 z-[1] text-body-xs-regular leading-4 text-gray-600',
      'group-focus-within:top-0',
      'group-focus-within:translate-y-[-0.4rem]',
      'group-focus-within:text-[0.75rem] group-focus-within:leading-4',
      'group-focus-within:left-3',
      'group-focus-within:px-xxxs',
      'group-focus-within:bg-[linear-gradient(transparent_0.4rem,_white_0rem_0.6rem,_transparent_0rem)]',
    ],
    labelAsFieldset: [
      'top-0',
      'left-3',
      'px-[0.0625rem]',
      'text-[0.75rem]',
      'leading-[0.75rem]',
      '-translate-y-1.5',
      'bg-[linear-gradient(transparent_0.3125rem,_white_0rem_0.4375rem,_transparent_0rem)]',
    ],
    labelRequired: 'pl-1 text-red-600',
    sideContainer: 'flex flex-1 flex-wrap gap-1',
    endMaskContainer: 'pointer-events-none absolute top-1/2 -translate-y-1/2 text-inherit',
  },
  variants: {
    disabled: {
      true: {
        container: 'opacity-50 hover:text-gray-400',
        input: 'placeholder-gray-400',
        inputContainer: 'hover:text-gray-400 hover:outline-gray-400',
      },
    },
    error: {
      true: {
        input: 'placeholder-red-400 hover:text-red-500',
        inputContainer: [
          'text-red-500 outline-red-500',
          'hover:text-red-500 hover:outline-red-500',
          'focus-within:text-red-500 focus-within:outline-red-500',
        ],
        helper: 'text-red-500',
        label: 'text-red-500',
        endMaskContainer: 'text-red-500',
      },
    },
    loading: {
      true: {
        input: 'cursor-progress',
        inputContainer: 'skeleton-linear cursor-progress',
      },
    },
    resize: {
      true: {
        input: 'resize',
        inputContainer: 'w-fit',
      },
      false: {
        input: 'resize-none',
      },
    },
    size: {
      small: {
        input: 'h-8',
        inputContainer: 'h-8',
      },
      medium: {
        inputContainer: 'px-4 py-2',
        label: 'top-3',
      },
      large: {
        inputContainer: 'px-4 py-3',
        label: 'top-4',
      },
    },
  },
  defaultVariants: {
    disabled: false,
    error: false,
    loading: false,
    resize: false,
    size: 'large',
  },
});

export default inputStyles;
