import { t } from 'i18next';

import AircraftSearch from '../aircraft-search';
import DynamicViewFilters from '../dynamic-view-filters';

import ExploreSectionStyles from './explore-section-styles';

import type { DynamicViewFiltersState, Hangars } from 'types';

const { exploreSectionContainer, exploreSectionFields, exploreSectionTitle } = ExploreSectionStyles();

type ExploreSectionProps = {
  searchText: string;
  setSearchText: (text: string) => void;
  setFilters: React.Dispatch<React.SetStateAction<DynamicViewFiltersState>>;
  filters: DynamicViewFiltersState;
  hangarOptions: Hangars[];
  setFilteredHangars: React.Dispatch<React.SetStateAction<Hangars[]>>;
  filteredHangars: Hangars[];
};

function ExploreSection({
  searchText,
  setSearchText,
  setFilters,
  filters,
  hangarOptions,
  setFilteredHangars,
  filteredHangars,
}: ExploreSectionProps) {
  return (
    <div className={exploreSectionContainer()}>
      <h3 className={exploreSectionTitle()}>{t('pages.dynamic-view.explore-section.title')}</h3>

      <div className={exploreSectionFields()}>
        <DynamicViewFilters setFilters={setFilters} filters={filters} />

        <AircraftSearch
          searchText={searchText}
          setSearchText={setSearchText}
          hangarOptions={hangarOptions}
          setFilteredHangars={setFilteredHangars}
          filteredHangars={filteredHangars}
        />
      </div>
    </div>
  );
}

export default ExploreSection;
