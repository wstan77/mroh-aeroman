import { tv } from 'utils';

const SelectStyles = tv({
  slots: {
    dropdown: [
      'outline outline-1 -outline-offset-1 outline-gray-100',
      '-mx-4 flex max-h-96 flex-col gap-1 rounded-lg bg-white p-1 shadow-table-border',
      'p-0',
    ],
    dropdownContent: 'flex flex-col overflow-hidden',
    dropdownHeader: 'flex items-center justify-between gap-1 p-3',
    toggleSelectionButton: 'p-0 text-body-xs-semibold text-gray-600 underline',
    selectionCountText: 'text-body-xs-semibold text-gray-600',
    dropdownList: 'flex max-h-[256px] flex-col overflow-y-auto',
    checkboxLabel: 'text-body-xs-regular text-gray-600',
    checkboxBody: 'items-center, border-t p-3',
    empty: 'p-2 text-caption-semibold leading-4',
    arrow: 'transition-transform ease-in-out',
  },
  variants: {
    open: {
      true: {
        arrow: 'rotate-180',
      },
      false: {
        arrow: 'rotate-0',
      },
    },
  },
});

export default SelectStyles;
