import { tv } from 'utils';

const ContextMenuStyles = tv({
  slots: {
    container: 'absolute z-50 w-[130px] border border-gray-300 bg-white shadow-lg',
    containerBlock: 'absolute z-50 h-[50px] w-[130px] border border-gray-300 bg-white shadow-lg',
    option:
      'flex h-[25px] w-full items-center gap-2 border-b border-gray-200 px-4 py-2 text-left text-[12px] text-gray-950 hover:bg-[#F5F5F5]',
    eventSummary:
      'flex h-[25px] w-full items-center gap-2 border bg-neutral-200 pl-[15px] text-left text-[12px] font-bold text-gray-950',
  },
  variants: {
    mode: {
      none: { container: 'h-[50px]' },
      selected: { container: 'h-[75px]' },
      multiple: { container: 'h-[100px]' },
    },
  },
  defaultVariants: {
    mode: 'none',
  },
});

export default ContextMenuStyles;
