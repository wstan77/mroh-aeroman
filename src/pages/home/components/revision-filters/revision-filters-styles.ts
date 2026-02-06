import { tv } from 'utils';

const RevisionFiltersStyles = tv({
  slots: {
    container: 'flex min-h-fit items-center gap-4',
    popOverContainer: 'w-[432px]',
    filterButton: 'min-w-fit',
    checkbox:
      'mr-xl size-6 appearance-none rounded border border-gray-300 checked:border-transparent checked:bg-[#CD3345] checked:before:mt-[-5px] checked:before:block checked:before:text-center checked:before:text-body-m-regular checked:before:text-white checked:before:content-["✓"] focus:ring-0',
  },
});

export default RevisionFiltersStyles;
