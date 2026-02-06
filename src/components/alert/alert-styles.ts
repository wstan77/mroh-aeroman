import { tv } from 'utils';

const AlertStyles = tv({
  slots: {
    root: [
      'flex items-center gap-2 px-5 py-3 text-caption-regular',
      'rounded-notification bg-gray-900 text-white shadow-notification',
    ],
    children: 'max-w-[408px] flex-1',
    icon: 'size-6 rounded-full',
  },
  variants: {
    variant: {
      success: {
        icon: 'fill-success-500',
      },
      error: {
        icon: 'fill-cardinal-600',
      },
      warning: {
        icon: 'fill-warning-500',
      },
      info: {
        icon: 'fill-blue-600',
      },
    },
  },
});

export default AlertStyles;
