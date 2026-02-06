import { tv } from 'utils';

const LayoutStyles = tv({
  slots: {
    shell: 'flex',
    header: '',
    navbar: 'absolute z-[299] flex min-h-dvh flex-col gap-6 bg-neutral-200 transition-[width]',
    main: 'ml-navbar-collapse-width max-h-screen w-full overflow-y-auto p-8',
    footer: '',
  },
  variants: {
    collapsed: {
      true: {
        navbar: 'w-navbar-collapse-width',
      },
      false: {
        navbar: 'w-[312px]',
      },
    },
    shouldHideMenu: {
      false: {
        main: '!ml-0',
      },
    },
  },
});

export default LayoutStyles;
