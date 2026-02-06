import { tv } from 'utils';

const SearchSectionStyles = tv({
  slots: {
    container: 'flex w-full items-center justify-between',
    rightSectionContainer: 'flex items-center gap-6',
    search: 'min-w-[520px] rounded-full outline-gray-100 [&_svg]:size-6 [&_svg]:text-gray-500',
    dateInput: 'min-w-80',
    dateSearchContainer: 'flex gap-5',
    datepickerStyle: 'min-w-[226px] [&>div>button]:border-none',
  },
});

export default SearchSectionStyles;
