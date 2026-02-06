import { tv } from 'utils';

const NotificationCollapseStyles = tv({
  slots: {
    container: 'flex flex-col border bg-white p-1',
    status: 'h-[44px] w-2 rounded',
    button: 'flex-1 active:translate-y-0',
    title: 'text-caption-semibold italic',
    subtitle: 'text-caption-regular text-gray-600',
    descriptionContainer: 'flex gap-1',
    childrenContainer: 'mx-4 w-full whitespace-pre-wrap py-2 text-caption-regular text-gray-600',
    viewButton: 'text-caption-semibold text-black underline',
  },
  variants: {
    variant: {
      success: {
        status: 'bg-success-500',
      },
      error: {
        status: 'bg-cardinal-500',
      },
      inProgress: {
        status: 'bg-warning-500',
      },
    },
    open: {
      true: {
        container: 'shadow-notification',
        childrenContainer: 'border-t',
      },
    },
  },
  defaultVariants: {
    variant: 'success',
  },
});

export default NotificationCollapseStyles;
