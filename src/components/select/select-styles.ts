import { tv } from 'utils';

const SelectStyles = tv({
  slots: {
    dropdown: [
      'overflow-auto outline outline-1 -outline-offset-1 outline-gray-100',
      '-mx-4 flex max-h-96 flex-col gap-1 rounded-lg bg-white p-1 shadow-table-border',
    ],
    option: [
      'break-all rounded-md p-2 text-left text-caption-semibold leading-4 outline-none',
      'hover:bg-neutral-300 focus:bg-neutral-300',
      'aria-[selected="true"]:bg-neutral-400',
    ],
    optionContainer: ['flex flex-row items-center gap-2', 'hover:bg-neutral-300', 'aria-[selected="true"]:bg-neutral-400'],
    empty: 'p-2 text-caption-semibold leading-4',
    arrow: 'transition-transform ease-in-out',
    disablePointer: 'pointer-events-none',
    dropdownHeader: 'flex items-center justify-between gap-1 p-3',
    selectionCountText: 'text-body-xs-semibold text-gray-600',
    toggleSelectionButton: 'p-0 text-body-xs-semibold text-gray-600 underline disabled:text-gray-200',
    optionStyle: [
      'break-all rounded-md p-2 text-left text-caption-semibold leading-4 outline-none',
      'hover:bg-neutral-300 focus:bg-neutral-300',
    ],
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
