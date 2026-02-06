import { tv } from 'utils';

const CollapseStyle = tv({
  slots: {
    container: 'flex flex-col border-b border-b-gray-200 data-[active=true]:border-b-0 data-[open=true]:border-b-0',
    triggersContainer:
      'group flex min-h-14 w-full min-w-fit items-center justify-between gap-3.5 rounded-full text-body-xs-semibold text-gray-900 data-[active=true]:bg-white data-[active=true]:text-body-s-bold data-[open=true]:text-body-s-bold',
    collapseContainer: '',
    button: 'flex-1',
  },

  variants: {
    variant: {
      'no-underline': {
        container: 'border-b-0',
      },
    },
    collapsed: {
      true: {
        container: 'flex items-center justify-center text-center',
        button: 'font gap-0',
        triggersContainer: 'py-2 data-[active=true]:rounded-full data-[open=true]:rounded-full',
      },
      false: {
        triggersContainer: 'px-3 py-2 text-body-s-semibold data-[active=true]:text-body-s-bold',
      },
    },
  },
});

export default CollapseStyle;
