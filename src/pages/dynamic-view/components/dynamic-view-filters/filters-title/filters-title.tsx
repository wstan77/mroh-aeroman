import { t } from 'i18next';

import { Button } from 'components';

import FiltersTitleStyles from './filters-title-styles';

const { container, title, clearAllButton } = FiltersTitleStyles();

interface FiltersTitleProps {
  filterTitle?: string;
  onClearAll?: () => void;
  totalFilters?: string;
}

const defaultFilterTitle = t('pages.dynamic-view.explore-section.filters-applied');

function FiltersTitle({ filterTitle = defaultFilterTitle, onClearAll, totalFilters = '' }: FiltersTitleProps) {
  const clearAll = () => {
    onClearAll?.();
  };

  return (
    <div className={container()}>
      <h3 className={title()}>{`${filterTitle} ${totalFilters}`}</h3>

      <Button className={clearAllButton()} variant="tertiary" onClick={() => clearAll()}>
        {t('pages.dynamic-view.explore-section.clear-all')}
      </Button>
    </div>
  );
}

export default FiltersTitle;
