import { tv } from 'utils';

const ModalStyles = tv({
  slots: {
    root: ['fixed inset-0 z-[350] flex h-dvh w-dvw flex-col items-center justify-center bg-neutral-900/75', 'transition-all'],
    container: 'relative flex w-[29rem] flex-col items-center gap-4 rounded-lg bg-white text-center',
    header: 'flex',
    body: 'flex w-full flex-col',
    footer: 'flex w-full gap-6 pt-4',
    okButton: 'min-w-40 text-[18px]',
    cancelButton: 'min-w-40',
    closeButton: 'absolute right-2 top-2 p-0.5 active:translate-y-0',
    title: 'flex text-heading-h5 text-gray-950',
    subTitle: 'flex text-body-s-regular text-gray-600',
    logo: 'flex max-h-16',
  },
  variants: {
    variant: {
      info: {
        container: 'px-8 py-10',
      },
      windowWithNoOverflow: {
        container: 'gap-0 pt-10',
        body: 'mt-2 max-h-[calc(100vh-20rem)] w-full border-t border-t-neutral-300 bg-neutral-200 px-8 py-6',
        footer: 'rounded-b-lg bg-neutral-200 pb-10',
      },
      window: {
        container: 'gap-0 pt-10',
        body: 'mt-2 max-h-[calc(100vh-20rem)] w-full overflow-auto border-t border-t-neutral-300 bg-neutral-200 px-8 py-6',
        footer: 'rounded-b-lg bg-neutral-200 pb-10',
      },
    },
    blurBackdrop: {
      true: {
        root: 'backdrop-blur-sm backdrop-filter',
      },
    },
    footerAlign: {
      left: {
        footer: 'justify-start',
      },
      center: {
        footer: 'justify-center',
      },
      right: {
        footer: 'justify-end',
      },
    },
    fullScreen: {
      true: {
        container: 'size-full max-h-[unset] max-w-[unset] rounded-none',
      },
    },
    open: {
      true: {
        root: 'opacity-100',
      },
      false: {
        root: 'opacity-0',
      },
    },
    transparentBackground: {
      true: {
        container: 'bg-transparent',
      },
    },
  },
  defaultVariants: {
    open: false,
    footerAlign: 'center',
    variant: 'info',
  },
});

export default ModalStyles;
