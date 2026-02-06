import { tv } from 'utils';

const LinkStyles = tv({
  base: [
    'group flex min-h-fit min-w-fit items-center justify-start gap-1 text-body-xs-regular text-gray-900 transition-colors [&_svg]:min-h-6 [&_svg]:min-w-6',
  ],
  variants: {
    loading: {
      true: 'skeleton-linear cursor-progress',
    },
    size: {
      medium: '',
    },
    variant: {
      default:
        'justify-start border-b border-gray-200 px-3 py-2 text-body-xs-semibold hover:rounded-full hover:border-b-0 hover:bg-white [&_svg]:size-6 [&_svg]:hover:text-cardinal-600',
      collapsed:
        'flex-col justify-start border-b border-gray-200 py-2 text-[11px] hover:rounded-r-full hover:border-b-0 hover:bg-white [&_svg]:size-6 [&_svg]:hover:text-cardinal-600',
      list: 'justify-start border-b border-b-gray-200 data-[last=true]:border-b-0 [&_svg]:size-6',
      'list-collapsed': 'flex-col border-b border-b-gray-200 px-0 text-[11px] data-[last=true]:border-b-0 [&_svg]:size-6',
    },
  },
  defaultVariants: {
    size: 'medium',
    variant: 'default',
  },
});

export default LinkStyles;
