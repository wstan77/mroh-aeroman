import { useCallback, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { t } from 'i18next';
import { useForm } from 'react-hook-form';
import { IoSearch } from 'react-icons/io5';
import { TbDeviceTabletSearch } from 'react-icons/tb';
import { TiDocumentText } from 'react-icons/ti';

import { Button, FormDateRangePicker, Loader, Table } from 'components';
import FORMATS from 'constants/formats';

import { NonLinearDistributionColumns } from './events-syncronization-data';
import EventSyncStyles from './events-syncronization-styles';
import { workOrderSchema } from './events-syncronization-types';

import type { NonLinerDistribution, SyncGetParams, WorkOrderSchema } from './events-syncronization-types';
import type { Row } from '@tanstack/react-table';
import type { ApiPagination } from 'types';

const { dateInput, dateInputContainer, filterContainer, filterTitle, totalResults, notResultFound } = EventSyncStyles();

type NonLinearDistributionProps = {
  data: NonLinerDistribution[];
  setIsValid: (value: boolean) => void;
  loading: boolean;
  pagination: ApiPagination | undefined;
  onPaginationChange: Dispatch<SetStateAction<SyncGetParams>>;
  onSyncDataChange: (startDate: string | null, endDate: string | null) => void;
  setValuesToSync: Dispatch<SetStateAction<NonLinerDistribution[]>>;
};

const defaultData: NonLinerDistribution[] = [];

const defaultValues = {
  search: [],
};

function NonLinerDistributionComponent(props: NonLinearDistributionProps) {
  const { data = defaultData, setIsValid, setValuesToSync, onSyncDataChange, onPaginationChange, pagination, loading } = props;

  const { control, trigger, getValues } = useForm<WorkOrderSchema>({
    defaultValues,
    mode: 'onChange',
    resolver: zodResolver(workOrderSchema),
  });

  const [currentDates, setCurrentDates] = useState<(Date | null)[]>([]);

  const onSubmit = async () => {
    const isFormValid = await trigger();

    if (!isFormValid) {
      return;
    }

    const currentValues = getValues();

    const startDate = dayjs(currentValues.search[0]).format(FORMATS.DATE.YEAR_MONTH_DAY_DASH);
    const endDate = dayjs(currentValues.search[1]).format(FORMATS.DATE.YEAR_MONTH_DAY_DASH);

    setCurrentDates(currentValues.search);
    onSyncDataChange(startDate, endDate);

    return currentValues;
  };

  const onSelectRow = useCallback(
    (rows: Row<NonLinerDistribution>[]) => {
      const selectedNowOnPage = new Set(rows.map((r) => r.original.eventId));

      const currentPageIds = new Set((data ?? []).map((it) => it.eventId));

      setValuesToSync((prev) => {
        const byId = new Map<string, NonLinerDistribution>(prev.map((wo) => [wo.eventId, wo]));

        for (const id of currentPageIds) {
          if (!selectedNowOnPage.has(id)) {
            byId.delete(id);
          }
        }

        for (const r of rows) {
          byId.set(r.original.eventId, r.original);
        }

        const next = Array.from(byId.values());

        setIsValid(next.length > 0);

        return next;
      });
    },
    [data, setValuesToSync, setIsValid],
  );

  return (
    <div className={filterContainer()}>
      <p className={filterTitle()}>Sync by time period</p>

      <div className={dateInputContainer()}>
        <div className={dateInput()}>
          <FormDateRangePicker
            disabled={loading}
            popoverProps={{ zIndex: 350 }}
            label="Time Period"
            size="sm"
            placeholder="Filter by Date"
            classNames={{ input: 'w-[362px]', wrapper: 'w-[362px]' }}
            controller={{
              control,
              name: 'search',
            }}
          />
        </div>

        <Button type="button" onClick={onSubmit} className="ml-36 mt-3" startAdornment={<IoSearch />} disabled={loading}>
          Search
        </Button>
      </div>

      {currentDates.length === 2 && currentDates[0] && currentDates[1] && (
        <p className={totalResults()}>{`Showing ${data.length} results`}</p>
      )}

      {loading && (
        <div className={notResultFound()}>
          <Loader color="gray" size={48} />

          <p className="mt-8 text-[14px]">{t('pages.dynamic-view.events-synchronization.loading')}</p>
        </div>
      )}

      {currentDates.length === 0 && !loading ? (
        <div className={notResultFound()}>
          <p className="mt-4 text-[14px]">{t('pages.dynamic-view.events-synchronization.not-search')}</p>

          <TiDocumentText size={50} className="mt-8 text-[#697185]" />
        </div>
      ) : null}

      {data.length === 0 && currentDates[0] && currentDates[1] && !loading ? (
        <div className={notResultFound()}>
          <p className="mt-4 text-[14px]">{t('pages.dynamic-view.events-synchronization.not-found')}</p>

          <TbDeviceTabletSearch size={50} className="mt-8 text-[#697185]" />
        </div>
      ) : null}

      {currentDates.length === 2 && currentDates[0] && currentDates[1] && !loading && data.length > 0 ? (
        <Table
          getRowId={(row) => row.eventId}
          columns={NonLinearDistributionColumns}
          data={data}
          variant="inModalSync"
          onSelectRow={onSelectRow}
          pagination={pagination}
          onPaginationChange={onPaginationChange}
          tooltipOverflow
        />
      ) : null}
    </div>
  );
}

export default NonLinerDistributionComponent;
