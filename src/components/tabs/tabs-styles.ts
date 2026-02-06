import { tv } from 'utils';

const TabStyles = tv({
  slots: {
    tabButton: 'text-body-xs-regular',
    list: 'flex before:border-none',
    tabContent: 'pt-9',
  },
  variants: {
    variant: {
      default: {
        list: 'gap-3',
        tabButton:
          'border-b-[3px] border-b-neutral-600 pl-0 text-left text-body-s-regular text-neutral-600 data-[active=true]:border-b-cardinal-600 data-[active=true]:text-button-large data-[active=true]:text-cardinal-600',
      },
      pills: {
        list: 'gap-0',
        tabButton:
          'text-4 mr-5 rounded-full bg-transparent text-gray-500 outline outline-1 outline-gray-400 hover:bg-cardinal-50 hover:text-cardinal-600 hover:outline-cardinal-500 data-[active=true]:bg-cardinal-50 data-[active=true]:text-body-xs-bold data-[active=true]:text-cardinal-600 data-[active=true]:outline-cardinal-400',
      },
    },
    modal: {
      true: {
        list: 'flex-nowrap justify-center gap-0',
        tabButton: 'text-body-xs-regular data-[active=true]:text-body-xs-bold',
        tabContent: 'p-4',
      },
    },
    report: {
      true: {
        list: 'flex-nowrap gap-0',
        tabButton: 'text-body-xs-regular data-[active=true]:text-body-xs-bold',
        tabContent: 'p-4',
      },
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

export default TabStyles;
