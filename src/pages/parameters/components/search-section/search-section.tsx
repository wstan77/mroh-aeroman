import { t } from 'i18next';
import { LuPlus, LuTrash2 } from 'react-icons/lu';
import { Fragment } from 'react/jsx-runtime';

import { Button } from 'components';
import DownloadButton from 'components/download-button';

import SearchSectionLeftNode from './search-section-left-node';
import SearchSectionStyles from './search-section-styles';

import type { RightSectionItem, SearchSectionProps } from './search-section-types';

const { container, rightSectionContainer } = SearchSectionStyles();

function RightSectionItemMaker(item: RightSectionItem) {
  const { type } = item;

  switch (type) {
    case 'download': {
      const { ButtonProps } = item;
      const { filename, path, searchText, searchDate, ...rest } = ButtonProps || {};

      return (
        <DownloadButton
          path={path ?? ''}
          searchText={searchText ?? ''}
          searchDate={searchDate ?? ''}
          filename={filename ?? ''}
          {...rest}
        />
      );
    }

    case 'create': {
      const { ButtonProps } = item;

      return (
        <Button startAdornment={<LuPlus />} {...ButtonProps}>
          {ButtonProps?.children || t('utils.common.create')}
        </Button>
      );
    }

    case 'delete': {
      const { ButtonProps } = item;

      return (
        <Button startAdornment={<LuTrash2 />} variant="secondary" {...ButtonProps}>
          {ButtonProps?.children || t('utils.common.delete')}
        </Button>
      );
    }

    case 'custom': {
      const { component } = item;

      return component;
    }
  }
}

function SearchSection(props: SearchSectionProps) {
  const { setDate, setSearchValue, DateProps, SearchProps, rightSection, dateInputType } = props;

  return (
    <div className={container()}>
      <SearchSectionLeftNode
        setDate={setDate}
        setSearchValue={setSearchValue}
        DateProps={DateProps}
        SearchProps={SearchProps}
        dateInputType={dateInputType}
      />

      <div className={rightSectionContainer()}>
        {rightSection?.map((item) => <Fragment key={item.type}>{RightSectionItemMaker(item)}</Fragment>)}
      </div>
    </div>
  );
}

export default SearchSection;
