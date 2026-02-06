import { tv } from 'utils';

const LoaderStyles = tv({
  slots: {
    root: 'relative z-[99] flex items-center justify-center border-none stroke-cardinal-600',
    span: 'absolute text-gray-950',
    circular: 'opacity-25',
    svg: '',
  },
  variants: {
    absolute: {
      true: {
        root: 'absolute',
      },
    },
    blurBackdrop: {
      true: {
        root: 'backdrop-blur',
        svg: 'backdrop-blur',
      },
    },
    fullSize: {
      true: {
        root: 'size-full',
      },
    },
    layout: {
      true: {
        root: 'absolute inset-0 h-dvh w-dvw',
      },
    },
  },
});

export default LoaderStyles;
