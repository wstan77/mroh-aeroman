import { t } from 'i18next';
import { LuFilter } from 'react-icons/lu';
import { TbFileCode, TbTag } from 'react-icons/tb';

import { Airline } from 'assets/icons';
import { DinamicFilterInput, Popover } from 'components';
import Collapse from 'components/collapse';
import { PARAMETERS } from 'constants/endpoints';

import DynamicViewFiltersStyles from './dynamic-view-filters-styles';
import FiltersTitle from './filters-title';

import type {
  CategoryParameters,
  CheckTypeForParameters,
  CustomerForFleetType,
  CustomerForParameters,
  DynamicViewFiltersState,
} from 'types';

const { popOverContainer } = DynamicViewFiltersStyles();

type DynamicViewFiltersProps = {
  setFilters: React.Dispatch<React.SetStateAction<DynamicViewFiltersState>>;
  filters: DynamicViewFiltersState;
};

function DynamicViewFilters({ setFilters, filters }: DynamicViewFiltersProps) {
  const activeFiltersCount = Object.values(filters).filter((arr) => arr.length > 0).length;
  const activeFilterLabel = activeFiltersCount ? `(${activeFiltersCount})` : '';

  const onFilterChange = (key: keyof DynamicViewFiltersState, value: string[]) => {
    setFilters(
      (prev: DynamicViewFiltersState): DynamicViewFiltersState => ({
        ...prev,
        [key]: value,
      }),
    );
  };

  const customerContent = (
    <DinamicFilterInput<CustomerForParameters>
      endPoint={PARAMETERS.CUSTOMERS.INDEX}
      getOptionLabel={(c) => c.name}
      selectedItems={filters.customer}
      onChange={(value) => onFilterChange('customer', value)}
    />
  );

  const categoryContent = (
    <DinamicFilterInput<CategoryParameters>
      endPoint={PARAMETERS.CATEGORY.INDEX}
      getOptionLabel={(c) => c.categoryName}
      selectedItems={filters.category}
      onChange={(value) => onFilterChange('category', value)}
      searchParamName="categoryName"
    />
  );

  const fleetTypeContent = (
    <DinamicFilterInput<CustomerForFleetType>
      endPoint={PARAMETERS.FLEET_TYPE.INDEX}
      getOptionLabel={(c) => c.fleetTypeName}
      selectedItems={filters.fleetType}
      onChange={(value) => onFilterChange('fleetType', value)}
      searchParamName="fleetTypeName"
    />
  );

  const checkTypeContent = (
    <DinamicFilterInput<CheckTypeForParameters>
      endPoint={PARAMETERS.CHECK_TYPE.INDEX}
      getOptionLabel={(c) => c.checkTypeName}
      selectedItems={filters.checkType}
      onChange={(value) => onFilterChange('checkType', value)}
      searchParamName="checkTypeName"
    />
  );

  const clearAll = () => {
    setFilters({
      customer: [],
      category: [],
      fleetType: [],
      checkType: [],
    });
  };

  const Content = (
    <div className={popOverContainer()}>
      <FiltersTitle onClearAll={clearAll} totalFilters={activeFilterLabel} />

      <Collapse collapsedSection={customerContent} startAdornment={<Airline />}>
        {t('pages.dynamic-view.explore-section.filters-options.customer')}
      </Collapse>

      <Collapse collapsedSection={categoryContent} startAdornment={<TbTag />}>
        {t('pages.dynamic-view.explore-section.filters-options.category')}
      </Collapse>

      <Collapse collapsedSection={fleetTypeContent} startAdornment={<TbFileCode />}>
        {t('pages.dynamic-view.explore-section.filters-options.fleet-type')}
      </Collapse>

      <Collapse collapsedSection={checkTypeContent} startAdornment={<TbTag />}>
        {t('pages.dynamic-view.explore-section.filters-options.check-type')}
      </Collapse>
    </div>
  );

  return (
    <Popover content={Content} buttonSize="small">
      <div className="flex w-[81px]">
        <LuFilter size={18} className="m-1" />

        {t('pages.dynamic-view.explore-section.filters')}
      </div>
    </Popover>
  );
}

export default DynamicViewFilters;
