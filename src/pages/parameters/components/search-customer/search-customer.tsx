import { t } from 'i18next';
import { LuSearch } from 'react-icons/lu';

import Input from 'components/input';

import SearchCustomerStyles from './search-customer-styles';

import type { UseReactQueryDebouncedRequest } from 'hooks/use-react-query/use-react-query-types';

const { searchContainer, inputContainer, input } = SearchCustomerStyles();

type SearchCustomerProps = {
  searchValue: string;
  setSearchValue: (value: string) => void;
  debouncedRequest: (args: UseReactQueryDebouncedRequest) => void;
  placeholder?: string;
};

function SearchCustomer({ searchValue, setSearchValue, debouncedRequest, placeholder }: SearchCustomerProps) {
  const handleOnChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    debouncedRequest({
      time: 500,
      listener: true,
    });

    setSearchValue(event.target.value);
  };

  return (
    <div className={searchContainer()}>
      <div className={inputContainer()}>
        <Input
          placeholder={placeholder || t('pages.parameters.search-customer')}
          className={input()}
          value={searchValue}
          onChange={handleOnChange}
          startAdornment={<LuSearch />}
        />
      </div>
    </div>
  );
}

export default SearchCustomer;
