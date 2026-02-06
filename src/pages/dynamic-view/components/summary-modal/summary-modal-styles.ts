import { tv } from 'utils';

export const SummaryModalStyles = tv({
  slots: {
    modal: 'w-3/5',
    container: '-mx-8 -mb-6 flex flex-col gap-3',
    footer: 'flex px-8 text-left text-body-xxs-regular text-cardinal-600',
    tabPanel: '!p-0',
  },
});

export const SummaryTableStyles = tv({
  slots: {
    table: 'my-2 flex overflow-x-auto',
    cell: 'flex h-6 w-full items-center justify-center border-b border-b-gray-100 text-body-xxxs-regular text-gray-900',
  },
  variants: {
    isEndYear: {
      true: {
        cell: 'border-r border-r-gray-500',
      },
    },
    isFirstCol: {
      true: {
        cell: 'border-r border-r-gray-100 font-normal',
      },
    },
    isTotal: {
      true: {
        cell: 'bg-gray-100',
      },
    },
    isFirstRow: {
      true: {
        cell: 'bg-neutral-300 font-bold text-gray-950',
      },
    },
    nextIsTotal: {
      true: {
        cell: 'border-r-transparent',
      },
    },
    boldRow: {
      true: {
        cell: 'bg-gray-100 font-bold',
      },
    },
  },
  compoundVariants: [
    {
      isFirstCol: true,
      isFirstRow: true,
      class: {
        cell: 'border-r-transparent font-bold',
      },
    },
  ],
});
