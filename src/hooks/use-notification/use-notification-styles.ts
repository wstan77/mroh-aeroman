import { tv } from 'utils';

const UseNotificationStyles = tv({
  slots: {
    root: 'break-all transition-opacity',
    close: 'cursor-pointer active:translate-y-px',
  },
  variants: {
    open: {
      true: {
        root: 'opacity-100',
      },
      false: {
        root: 'opacity-0',
      },
    },
  },
});

export default UseNotificationStyles;
