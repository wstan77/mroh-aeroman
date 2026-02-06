import dayjs from 'dayjs';
import { t } from 'i18next';
import { CgSortAz } from 'react-icons/cg';
import { MdOutlineOutlinedFlag } from 'react-icons/md';

import { Checkbox, Popover } from 'components';
import Collapse from 'components/collapse';
import FORMATS from 'constants/formats';

import DynamicViewFiltersStyles from '../dynamic-view-filters/dynamic-view-filters-styles';
import FiltersTitle from '../dynamic-view-filters/filters-title/filters-title';

const { popOverContainer } = DynamicViewFiltersStyles();

type FlagsFiltersProps = {
  currentDates: (Date | null)[];
  onFlagsDataChange: (startDate: string | null, endDate: string | null, flagPrefix?: string) => void;
};

function FlagsFilters({ currentDates, onFlagsDataChange }: FlagsFiltersProps) {
  const onChangeFlag = (checked: boolean, prefix: string) => {
    const startDate = currentDates[0] ? dayjs(currentDates[0]).format(FORMATS.DATE.YEAR_MONTH_DAY_DASH) : null;
    const endDate = currentDates[1] ? dayjs(currentDates[1]).format(FORMATS.DATE.YEAR_MONTH_DAY_DASH) : null;

    if (checked) {
      onFlagsDataChange(startDate, endDate, prefix);
    } else {
      onFlagsDataChange(startDate, endDate);
    }
  };
  const FlagFilterContent = (
    <>
      <Checkbox
        label={t('pages.dynamic-view.events-synchronization.planning')}
        onChange={(event) => onChangeFlag(event.currentTarget.checked, 'P')}
        className="pb-2 pl-3 text-[14px]"
        size="xs"
        classNames={{
          label: 'text-[14px]',
        }}
      />

      <Checkbox
        label={t('pages.dynamic-view.events-synchronization.financial')}
        onChange={(event) => onChangeFlag(event.currentTarget.checked, 'F')}
        className="pb-2 pl-3 text-[14px]"
        size="xs"
        classNames={{
          label: 'text-[14px]',
        }}
      />
    </>
  );

  const Content = (
    <div className={popOverContainer()}>
      <FiltersTitle filterTitle="Filters" />

      <Collapse startAdornment={<MdOutlineOutlinedFlag />} collapsedSection={FlagFilterContent}>
        {t('pages.dynamic-view.events-synchronization.Type-of-flag')}
      </Collapse>
    </div>
  );

  return (
    <Popover content={Content} zIndex={350} TargetProps={{ className: '!rounded-[8px]' }}>
      <CgSortAz size={25} />

      {t('pages.dynamic-view.explore-section.filters')}
    </Popover>
  );
}

export default FlagsFilters;
