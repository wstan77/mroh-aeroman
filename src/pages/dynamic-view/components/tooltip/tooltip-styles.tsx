import { tv } from 'tailwind-variants';

export const TooltipStyles = tv({
  slots: {
    container: 'pointer-events-auto absolute z-[1000] border border-gray-300 bg-white p-3',
    itemsContainer: 'flex flex-col gap-1',
    items: 'flex gap-1',
    itemsBold: 'text-[10px] font-semibold capitalize text-[#262626]',
    itemsValue: 'text-[10px] text-[#262626]',
    flagsContainer: 'mt-2 flex flex-col gap-2',
    flagImage: 'size-6 rounded-full border bg-[#F3EAC4] p-1 text-[8px]',
    flagImageFinancial: 'size-6 rounded-full border bg-[#F3EAC4] p-1 text-[8px]',
    flagItemContainer: 'mt-3 flex items-center gap-2',
    flag: 'flex gap-1',
    categoryTitle: 'text-[8px] capitalize',
  },
});
