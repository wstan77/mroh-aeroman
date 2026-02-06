import { t } from 'i18next';
import { LuSearch } from 'react-icons/lu';

import Input from 'components/input';

import SearchCheckTypeStyles from './search-check-type-styles';

import type { UseReactQueryDebouncedRequest } from 'hooks/use-react-query/use-react-query-types';

const { searchContainer, inputContainer, input } = SearchCheckTypeStyles();

type SearchCheckTypeProps = {
  searchValue: string;
  setSearchValue: (value: string) => void;
  debouncedRequest: (args: UseReactQueryDebouncedRequest) => void;
  placeholder?: string;
};

function SearchCheckType({ searchValue, setSearchValue, debouncedRequest, placeholder }: SearchCheckTypeProps) {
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
          placeholder={placeholder || t('pages.parameters.search-check-type')}
          className={input()}
          value={searchValue}
          onChange={handleOnChange}
          startAdornment={<LuSearch />}
        />
      </div>
    </div>
  );
}

export default SearchCheckType;
