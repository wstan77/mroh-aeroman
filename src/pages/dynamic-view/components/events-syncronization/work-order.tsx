import { useCallback, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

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

import { workOrderColumns } from './events-syncronization-data';
import EventSyncStyles from './events-syncronization-styles';
import { workOrderSchema } from './events-syncronization-types';

import type { WorkOrder, WorkOrderSchema } from './events-syncronization-types';
import type { Row } from '@tanstack/react-table';
import type { ApiPagination, WorkOrdersGetParams } from 'types';

// eslint-disable-next-line style/operator-linebreak
const { dateInput, dateInputContainer, filterContainer, filterTitle, totalResults, tableContainer, notResultFound } =
  EventSyncStyles();

type WorkOrderProps = {
  data: WorkOrder[] | undefined;
  setIsValid: (value: boolean) => void;
  loading: boolean;
  pagination: ApiPagination | undefined;
  onPaginationChange: Dispatch<SetStateAction<WorkOrdersGetParams>>;
  onWorkOrderDataChange: (startDate: string | null, endDate: string | null) => void;
  setValuesToSync: Dispatch<SetStateAction<WorkOrder[]>>;
};

const defaultData: WorkOrder[] = [];

const defaultValues = {
  search: [],
};

function WorkOrderComponent(props: WorkOrderProps) {
  const {
    data = defaultData,
    loading,
    setIsValid,
    setValuesToSync,
    onWorkOrderDataChange,
    onPaginationChange,
    pagination,
  } = props;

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

    onWorkOrderDataChange(startDate, endDate);

    setCurrentDates(currentValues.search);

    return currentValues;
  };

  const onSelectRow = useCallback(
    (rows: Row<WorkOrder>[]) => {
      const selectedNowOnPage = new Set(rows.map((r) => r.original.eventId));

      const currentPageIds = new Set((data ?? []).map((it) => it.eventId));

      setValuesToSync((prev) => {
        const byId = new Map<string, WorkOrder>(prev.map((wo) => [wo.eventId, wo]));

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
    <div className={tableContainer()}>
      <div className={filterContainer()}>
        <p className={filterTitle()}>Sync by time period</p>

        <div className={dateInputContainer()}>
          <div className={dateInput()}>
            <FormDateRangePicker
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

          <Button type="button" onClick={onSubmit} className="ml-36 mt-3" startAdornment={<IoSearch />}>
            Search
          </Button>
        </div>

        {currentDates.length === 2 && currentDates[0] && currentDates[1] && (
          <p className={totalResults()}>{`Showing ${data.length} results`}</p>
        )}
      </div>

      {loading && (
        <div className={notResultFound()}>
          <Loader color="gray" />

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
          columns={workOrderColumns}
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

export default WorkOrderComponent;
