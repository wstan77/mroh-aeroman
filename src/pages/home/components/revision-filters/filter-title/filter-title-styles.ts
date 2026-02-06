import { tv } from 'utils';

const RevisionFiltersStyles = tv({
  slots: {
    filterContainer: 'flex items-center justify-between',
    filterTitle: 'text-[26px] font-bold',
    clearAllButton: 'text-[16px]',
  },
  variants: {
    disabledClearButton: {
      true: {
        clearAllButton: 'text-[#CA2539]',
      },
      false: {
        clearAllButton: 'text-[#9B9B9B] underline',
      },
    },
  },
});

export default RevisionFiltersStyles;
