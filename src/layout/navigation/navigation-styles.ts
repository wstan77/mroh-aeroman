import { tv } from 'utils';

const NavigationCollapseStyles = tv({
  slots: {
    button: '',
    image: 'h-10',
    logo: 'flex cursor-pointer justify-center px-4 data-[collapsed=false]:justify-start data-[collapsed=false]:px-4',
    logoCollapsed: 'h-14 w-8',
    logoExpanded: 'h-12 w-[156px]',
    nav: 'relative flex min-h-screen flex-col gap-6 py-6 shadow-[0px_4px_4px_0px_#00000033]',
    items: 'flex flex-1 flex-col gap-1 px-4',
    link: 'h-14 text-gray-900 data-[active=true]:border-b-0 data-[active=true]:bg-white [&_svg]:stroke-cardinal-700',
    arrowContainer: 'absolute right-0 top-0',
    arrow: 'left-6 top-8 size-12 rounded-full bg-neutral-200 p-3 text-cardinal-700',
  },
  variants: {
    secondary: {
      false: {
        root: '',
        button: '',
        link: 'data-[active=true]:rounded-full data-[active=true]:font-bold data-[active=true]:text-cardinal-700 [&_svg]:stroke-gray-900',
      },
      true: {
        root: '',
        button: '',
        link: 'data-[active=true]:rounded-full data-[active=true]:font-bold data-[active=true]:text-cardinal-700 [&_svg]:stroke-cardinal-700',
      },
    },
  },
  defaultVariants: {
    secondary: false,
  },
});

export default NavigationCollapseStyles;
