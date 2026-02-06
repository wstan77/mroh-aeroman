import { tv } from 'utils';

const ButtonStyles = tv({
  base: [
    'text-button-medium group flex items-center justify-center gap-2 rounded-[100px] px-4 py-2 text-white',
    'disabled:pointer-events-none disabled:translate-y-0 disabled:cursor-not-allowed disabled:shadow-none',
    'focus-visible:outline-none active:translate-y-px',
  ],
  variants: {
    loading: {
      true: 'skeleton-linear cursor-progress',
    },
    size: {
      extraSmall: 'size-8',
      small: 'h-8',
      medium: 'h-10',
      large: 'h-12',
      'extra-large': 'h-12 w-[240px]',
    },
    variant: {
      'no-style': '',
      primary: [
        'bg-cardinal-700 hover:bg-cardinal-500 hover:shadow-m3-elevation-light-1 focus:shadow-m3-elevation-light-1',
        'focus:bg-cardinal-800 focus-visible:bg-cardinal-700 disabled:bg-gray-200',
      ],
      secondary: [
        'text-button-small text-gray-900 outline outline-1 -outline-offset-1 outline-gray-900 hover:bg-neutral-100',
        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gray-900',
        'focus:bg-neutral-200 focus:outline-2 focus:-outline-offset-2 focus:outline-gray-800',
        'disabled:bg-neutral-200 disabled:text-gray-300 disabled:outline-gray-200',
      ],
      tertiary: 'text-cardinal-600 hover:bg-cardinal-100 disabled:text-gray-300 data-[collapsed=false]:p-1',
      icon: [
        'aspect-square h-[unset] p-2',
        'bg-cardinal-700 hover:bg-cardinal-500 hover:shadow-m3-elevation-light-1 focus:shadow-m3-elevation-light-1',
        'focus:bg-cardinal-800 focus-visible:bg-cardinal-700 disabled:bg-gray-200',
      ],
      'icon-light': [
        'aspect-square h-[unset] p-2 text-gray-900 outline outline-1 -outline-offset-1 outline-gray-900',
        'hover:text-cardinal-700 hover:outline-cardinal-700',
        'focus:bg-cardinal-700 focus:text-white focus:shadow-m3-elevation-light-1 focus:outline-none',
        'disabled:text-gray-200 disabled:outline-gray-200',
        'active:text-white',
      ],
      'icon-secondary': [
        'aspect-square h-[unset] p-2 text-gray-900 outline outline-1 -outline-offset-1 outline-gray-900',
        'hover:bg-neutral-100 hover:text-cardinal-700 hover:outline-cardinal-700',
        'active:bg-neutral-200 active:text-cardinal-500',
        'disabled:text-gray-200 disabled:outline-gray-200',
      ],
      collapse: 'h-auto justify-start p-0 text-gray-900 [&_svg]:size-6 group-data-[open=true]:[&_svg]:text-cardinal-600',
      'menu-action':
        'w-full justify-start rounded-none border-b border-b-gray-200 p-6 text-left text-body-xs-regular text-gray-950 hover:cursor-pointer hover:bg-gray-100 data-[last=true]:border-b-0',
    },
    'no-outlined': {
      true: 'outline-transparent hover:outline-transparent',
    },
  },
  defaultVariants: {
    size: 'medium',
    variant: 'primary',
  },
});

export default ButtonStyles;
