import { useTranslation } from 'react-i18next';

import RevisionFiltersStyles from './filter-title-styles';

type FilterTitleProps = {
  disabledClearButton: boolean;
  clearAllFilters: () => void;
};

function FilterTitle({ disabledClearButton, clearAllFilters }: FilterTitleProps) {
  const { t } = useTranslation();

  const { filterContainer, filterTitle, clearAllButton } = RevisionFiltersStyles({});

  return (
    <div className={filterContainer()}>
      <h2 className={filterTitle()}>{t('pages.home.filter-title')}</h2>

      <button
        className={clearAllButton({ disabledClearButton })}
        type="button"
        disabled={!disabledClearButton}
        onClick={clearAllFilters}>
        {t('pages.home.clear-all')}
      </button>
    </div>
  );
}

export default FilterTitle;
