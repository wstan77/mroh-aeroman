import { tv } from 'utils';

const NotificationCollapseStyles = tv({
  slots: {
    container: 'flex flex-col border bg-white p-1',
    status: 'h-[44px] w-2 rounded',
    button: 'flex-1 active:translate-y-0',
    title: 'text-caption-semibold italic text-[#000000]',
    date: 'text-caption-regular text-gray-800',
    subtitle: 'text-caption-regular text-gray-600',
    descriptionContainer: 'flex gap-1',
    childrenContainer: 'mx-4 w-full whitespace-pre-wrap py-2 text-caption-regular text-gray-600',
    viewButton: 'text-caption-semibold text-black underline',
    boxContainer: 'h-xxxxxl flex-1 gap-2 p-1 [&_div:has(>svg)]:mr-4',
  },
  variants: {
    variant: {
      success: {
        status: 'h-[55px] bg-success-500',
      },
      error: {
        status: 'h-[55px] bg-cardinal-500',
      },
      partial: {
        status: 'bg-warning-500',
      },
      inProgress: {
        status: 'bg-warning-600',
        boxContainer: 'h-[47px]',
        descriptionContainer: 'gap-0',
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
