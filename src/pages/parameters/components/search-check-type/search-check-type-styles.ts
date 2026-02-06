import { tv } from 'utils';

const SearchCheckTypeStyles = tv({
  slots: {
    searchContainer: 'mb-6 flex min-w-[654px] justify-between',
    inputContainer: 'max-w-3xl flex-1',
    input: 'mr-4 first:[&_div:first-child]:rounded-[67px]',
  },
});

export default SearchCheckTypeStyles;
