import { tv } from 'utils';

const NavigationCollapseStyles = tv({
  slots: {
    root: 'text-gray-900 [&_svg]:text-cardinal-700',
    link: 'rounded-r-full border-none hover:bg-neutral-300',
  },
  variants: {
    collapsed: {
      true: {
        root: '[&_button]:flex-col [&_button]:text-body-xxs-regular [&_button]:data-[active=true]:text-[11px] [&_button]:data-[active=true]:font-bold [&_button]:data-[active=true]:text-cardinal-700',
        link: 'h-14 justify-center py-0 text-gray-600',
      },
      false: {
        root: '[&_button]:text-body-xs-semibold [&_button]:data-[active=true]:text-body-s-bold [&_button]:data-[active=true]:text-cardinal-700',
        link: 'w-full rounded-full px-6 py-3 text-gray-600',
      },
    },
  },
  defaultVariants: {
    collapsed: false,
  },
});

export default NavigationCollapseStyles;
