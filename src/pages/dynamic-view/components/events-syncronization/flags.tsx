import type { Dispatch, SetStateAction } from 'react';
import { useCallback, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { Loader } from '@mantine/core';
import dayjs from 'dayjs';
import { t } from 'i18next';
import { useForm } from 'react-hook-form';
import { IoSearch } from 'react-icons/io5';
import { TbDeviceTabletSearch } from 'react-icons/tb';
import { TiDocumentText } from 'react-icons/ti';

import { Button, FormDateRangePicker, Table } from 'components';
import FORMATS from 'constants/formats';

import { FlagsColumns } from './events-syncronization-data';
import EventSyncStyles from './events-syncronization-styles';
import { workOrderSchema } from './events-syncronization-types';
import FlagsFilters from './flags-filters';

import type { Flags, FlagsGetParams, WorkOrderSchema } from './events-syncronization-types';
import type { Row } from '@tanstack/react-table';
import type { ApiPagination } from 'types';

// eslint-disable-next-line style/operator-linebreak
const { dateInput, dateInputContainer, filterContainer, filterTitle, totalResults, tableContainer, filter, notResultFound } =
  EventSyncStyles();

type FlagsProps = {
  data: Flags[];
  setIsValid: (value: boolean) => void;
  loading: boolean;
  pagination: ApiPagination | undefined;
  onPaginationChange: Dispatch<SetStateAction<FlagsGetParams>>;
  onFlagsDataChange: (startDate: string | null, endDate: string | null, flagPrefix?: string) => void;
  setValuesToSync: Dispatch<SetStateAction<Flags[]>>;
};

const defaultData: Flags[] = [];

const defaultValues = {
  search: [],
};

function FlagsComponent(props: FlagsProps) {
  const { data = defaultData, setIsValid, setValuesToSync, onFlagsDataChange, onPaginationChange, pagination, loading } = props;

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

    onFlagsDataChange(startDate, endDate);

    setCurrentDates(currentValues.search);

    return currentValues;
  };

  const makeRowId = (it: Flags, idx: number) => `${it.eventId}__${idx}`;

  const onSelectRow = useCallback(
    (rows: Row<Flags>[]) => {
      const currentPageIds = new Set((data ?? []).map((it, idx) => makeRowId(it, idx)));

      setValuesToSync((prev) => {
        const byRowId = new Map<string, Flags>();

        prev.forEach((f, idx) => {
          const key = (f as Flags).__rowId ?? makeRowId(f, idx);

          if (!currentPageIds.has(key)) {
            byRowId.set(key, f);
          }
        });

        rows.forEach((r) => {
          const rowId = r.id;
          const original = r.original as Flags;

          byRowId.set(rowId, { ...original, __rowId: rowId });
        });

        const next = Array.from(byRowId.values());

        setIsValid(next.length > 0);

        return next;
      });
    },
    [data, setValuesToSync, setIsValid],
  );

  return (
    <div className={tableContainer()}>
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
      </div>

      <div className={filter()}>
        <FlagsFilters currentDates={currentDates} onFlagsDataChange={onFlagsDataChange} />
      </div>

      {loading && (
        <div className={notResultFound()}>
          <Loader color="gray" size="xl" />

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
          getRowId={(row, index) => `${row.eventId}__${index}`}
          columns={FlagsColumns}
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

export default FlagsComponent;
