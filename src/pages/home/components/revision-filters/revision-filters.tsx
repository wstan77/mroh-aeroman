import { useEffect, useState } from 'react';

import { useTranslation } from 'react-i18next';
import { LuCalendar, LuCheckCheck, LuFileCode, LuListFilter, LuTag } from 'react-icons/lu';

import { Opcos } from 'assets/icons';
import Collapse from 'components/collapse';
import Popover from 'components/popover';

import DinamicInput from './dinamic-input';
import FilterTitle from './filter-title/filter-title';
import FilterSummary from './filters-summary/filters-summary';
import OpcoList from './opco-list/opco-list';
import RevisionFiltersStyles from './revision-filters-styles';

import type { RevisionFiltersProps } from './revision-filters-types';
import type { RevisionGetParams } from 'types';

function RevisionFilters(props: RevisionFiltersProps) {
  const { onSubmitFilters, opcosList } = props;

  const [currentActiveFilters, setCurrentActiveFilters] = useState(0);
  const [selectedOpcos, setSelectedOpcos] = useState<string[]>([]);
  const [selectedRevisionNames, setSelectedRevisionNames] = useState<string[]>([]);
  const [selectedWeeks, setSelectedWeeks] = useState<string[]>([]);
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  const [isOfficial, setIsOfficial] = useState<boolean | undefined>(undefined);

  const currentFilterMessage = currentActiveFilters === 0 ? '' : `(${currentActiveFilters})`;
  const { t } = useTranslation();

  useEffect(() => {
    const data: RevisionGetParams = {
      opCoId: selectedOpcos.join(','),
      revisionName: selectedRevisionNames.join(','),
      revisionCode: selectedCodes.join(','),
      weekNumber: selectedWeeks.join(','),
      isOfficial: isOfficial !== undefined ? isOfficial : undefined,
      pageIndex: 0,
      pageSize: 5,
    };

    onSubmitFilters?.({ ...data });

    let activeFilters = 0;

    for (const key in data) {
      if (
        key !== 'pageIndex' && // eslint-disable-line style/operator-linebreak
        key !== 'pageSize' && // eslint-disable-line style/operator-linebreak
        data[key as keyof RevisionGetParams] !== '' && // eslint-disable-line style/operator-linebreak
        data[key as keyof RevisionGetParams] !== null && // eslint-disable-line style/operator-linebreak
        data[key as keyof RevisionGetParams] !== undefined && // eslint-disable-line style/operator-linebreak
        data[key as keyof RevisionGetParams] !== false
      ) {
        activeFilters++;
      }
    }

    setCurrentActiveFilters(activeFilters);
  }, [selectedOpcos, selectedRevisionNames, selectedWeeks, isOfficial, selectedCodes, onSubmitFilters]);

  const { container, popOverContainer, filterButton, checkbox } = RevisionFiltersStyles({});

  const clearAll = () => {
    setCurrentActiveFilters(0);
    setSelectedOpcos([]);
    setSelectedRevisionNames([]);
    setSelectedWeeks([]);
    setSelectedCodes([]);
    setIsOfficial(undefined);
  };

  const handleOpcos = (code: string) => {
    setSelectedOpcos((prevSelected) => {
      if (prevSelected.includes(code)) {
        return prevSelected.filter((c) => c !== code);
      }

      return [...prevSelected, code];
    });
  };

  const activeFilters = {
    opCoIds: selectedOpcos,
    revisionNames: selectedRevisionNames,
    revisionCodes: selectedCodes,
    weekNumbers: selectedWeeks.join(','),
    isOfficial,
  };

  const RevisionName = (
    <DinamicInput
      handleInputs={setSelectedRevisionNames}
      currentInputs={selectedRevisionNames}
      activeFilters={activeFilters}
      placeholder={t('pages.home.name-revision-placeholder')}
      type="revisionName"
    />
  );

  const SelectedCode = (
    <DinamicInput
      handleInputs={setSelectedCodes}
      currentInputs={selectedCodes}
      activeFilters={activeFilters}
      placeholder={t('pages.home.revision-code-placeholder')}
      type="revisionCode"
    />
  );

  const SelectedWeek = (
    <DinamicInput
      handleInputs={setSelectedWeeks}
      activeFilters={activeFilters}
      currentInputs={selectedWeeks}
      placeholder={t('pages.home.revision-week-placeholder')}
      type="week"
    />
  );

  const IsOfficialComponent = (
    <div className="mt-5 flex pl-5">
      <input
        type="checkbox"
        checked={isOfficial}
        onChange={() => setIsOfficial((prev) => (prev === true ? undefined : true))}
        className={checkbox()}
      />

      <p>{t('pages.home.revision-official')}</p>
    </div>
  );

  const Content = (
    <div className={popOverContainer()}>
      <FilterTitle disabledClearButton={currentActiveFilters > 0} clearAllFilters={clearAll} />

      <Collapse
        collapsedSection={<OpcoList selectedOpcos={selectedOpcos} handleOpcos={handleOpcos} options={opcosList} />}
        startAdornment={<Opcos />}>
        {t('pages.home.company-opco')}
      </Collapse>

      <Collapse collapsedSection={RevisionName} startAdornment={<LuTag />}>
        {t('pages.home.revision-name-header')}
      </Collapse>

      <Collapse collapsedSection={SelectedCode} startAdornment={<LuFileCode />}>
        {t('pages.home.revision-code')}
      </Collapse>

      <Collapse collapsedSection={SelectedWeek} startAdornment={<LuCalendar />}>
        {t('pages.home.week-number')}
      </Collapse>

      <Collapse collapsedSection={IsOfficialComponent} startAdornment={<LuCheckCheck />}>
        {t('pages.home.official-revision')}
      </Collapse>
    </div>
  );

  return (
    <div className={container()}>
      <div className={filterButton()}>
        <Popover content={Content}>
          <LuListFilter />

          {`Filters ${currentFilterMessage}`}
        </Popover>
      </div>

      <FilterSummary
        data={{
          Company: { data: selectedOpcos, onClear: setSelectedOpcos },
          'Revision Name': { data: selectedRevisionNames, onClear: setSelectedRevisionNames },
          'Revision Code': { data: selectedCodes, onClear: setSelectedCodes },
          'Week Number': { data: selectedWeeks, onClear: setSelectedWeeks },
          'Official revision': { data: isOfficial, onClear: setIsOfficial },
        }}
        opcoList={opcosList}
      />
    </div>
  );
}

export default RevisionFilters;
