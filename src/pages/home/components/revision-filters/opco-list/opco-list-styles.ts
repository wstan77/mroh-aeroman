import { tv } from 'utils';

const RevisionFiltersStyles = tv({
  slots: {
    checkbox:
      'mr-xl size-6 appearance-none rounded border border-gray-300 checked:border-transparent checked:bg-[#CD3345] checked:before:mt-[-5px] checked:before:block checked:before:text-center checked:before:text-body-m-regular checked:before:text-white checked:before:content-["✓"] focus:ring-0',
    checkboxContainer: 'flex flex-col pl-5',
    label: 'flex h-[48px] items-center border-b border-b-gray-200',
  },
});

export default RevisionFiltersStyles;
