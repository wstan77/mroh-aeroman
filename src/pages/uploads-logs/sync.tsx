import { useEffect, useState } from 'react';

import { Box, Flex } from '@mantine/core';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import { Button, Loader, NotificationCollapseSync, TablePagination } from 'components';
import { SYNC } from 'constants/endpoints';
import { useReactQuery } from 'hooks';
import { emptyArray } from 'utils';

import { FORMATS } from '../../constants';

import UploadsLogsStyles from './uploads-logs-styles';

import type { UploadsLogsFilterStatus } from './uploads-logs-types';
import type { ApiResponse, SyncLog, syncLogGetParams } from 'types';

const { container, filterButton } = UploadsLogsStyles();

const statusMap: Record<string, 'success' | 'inProgress' | 'error'> = {
  SUCCESSFUL: 'success',
  PENDING: 'inProgress',
  FAILED: 'error',
};

const syncLabelMap: Record<'NON_LINEAR_DISTRIBUTION' | 'FLAG' | 'WORK_ORDER', string> = {
  WORK_ORDER: 'Sync Work Order',
  FLAG: 'Sync Flags',
  NON_LINEAR_DISTRIBUTION: 'Sync Non Linear Distribution',
};

function Sync() {
  const initialPagination = {
    page: 0,
    size: 10,
  };
  const [searchParamsByFilter, setSearchParamsByFilter] = useState<Record<UploadsLogsFilterStatus, syncLogGetParams>>({
    all: { ...initialPagination },
    success: { status: ['SUCCESSFUL'], ...initialPagination },
    failed: { status: ['FAILED'], ...initialPagination },
    inProgress: { status: ['PENDING'], ...initialPagination },
  });

  const [paginationState, setPaginationState] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const [statusFilter, setStatusFilter] = useState<UploadsLogsFilterStatus>('all');

  const searchParams = searchParamsByFilter[statusFilter];

  const { t } = useTranslation();

  const { response, isFetching } = useReactQuery<ApiResponse<SyncLog>>({
    url: SYNC.EVENT_LOGS,
    searchParams,
    refetchInterval: 15000,
  });

  const { items = emptyArray, pagination } = response?.data || {};

  const paginationTable = useReactTable({
    columns: emptyArray,
    data: emptyArray,
    manualFiltering: true,
    manualPagination: true,
    rowCount: pagination?.totalItems,
    state: {
      pagination: paginationState,
    },
    onPaginationChange: setPaginationState,
    getCoreRowModel: getCoreRowModel(),
  });

  const onClickFilterButton = (status: UploadsLogsFilterStatus) => {
    setStatusFilter(status);

    const { page, pageSize } = searchParamsByFilter[status];

    setPaginationState({ pageIndex: page, pageSize: pageSize || 5 });
  };

  useEffect(() => {
    setSearchParamsByFilter((prev) => ({
      ...prev,
      [statusFilter]: {
        ...prev[statusFilter],
        page: paginationState.pageIndex,
        pageSize: paginationState.pageSize,
        size: paginationState.pageSize,
      },
    }));
  }, [paginationState, statusFilter]);

  return (
    <Box className={container()}>
      <Flex gap={8}>
        <Button
          variant="secondary"
          className={filterButton({ filterButtonActive: statusFilter === 'all' })}
          onClick={() => onClickFilterButton('all')}>
          {t('pages.uploads-logs.filters.all')}
        </Button>

        <Button
          variant="secondary"
          className={filterButton({ filterButtonActive: statusFilter === 'success' })}
          onClick={() => onClickFilterButton('success')}>
          {t('pages.uploads-logs.filters.successful')}
        </Button>

        <Button
          variant="secondary"
          className={filterButton({ filterButtonActive: statusFilter === 'failed' })}
          onClick={() => onClickFilterButton('failed')}>
          {t('pages.uploads-logs.filters.failed')}
        </Button>

        <Button
          variant="secondary"
          className={filterButton({ filterButtonActive: statusFilter === 'inProgress' })}
          onClick={() => onClickFilterButton('inProgress')}>
          {t('pages.uploads-logs.filters.Progress')}
        </Button>
      </Flex>

      <div className={`${isFetching ? 'h-screen' : ''}`}>
        {isFetching ? <Loader absolute fullSize blurBackdrop /> : undefined}

        <div className="flex flex-col gap-4 p-2">
          {items.map((item) => {
            const { id, formattedStartedAt, events, failedEventCount, successfulEventCount, status, type } = item || {};
            const subtitle = t('pages.uploads-logs.sync-subtitle', {
              success: successfulEventCount,
              error: failedEventCount,
            });
            const partial = successfulEventCount > 0 && failedEventCount > 0;

            let currentStatus = statusMap[status];

            if (status === 'COMPLETED' && successfulEventCount > 0 && failedEventCount === 0) {
              currentStatus = 'success';
            }

            if (status === 'COMPLETED' && successfulEventCount === 0 && failedEventCount > 0) {
              currentStatus = 'error';
            }

            return (
              <NotificationCollapseSync
                key={id}
                variant={partial ? 'partial' : currentStatus}
                title={type in syncLabelMap ? syncLabelMap[type as keyof typeof syncLabelMap] : type}
                date={formattedStartedAt}
                subtitle={subtitle}
                onClickView={() => {}}>
                {events.map((event) => (
                  <div key={`${id}-event`} className="flex flex-col gap-2 text-caption-regular text-gray-600">
                    {`${event.customerCode} ${event.tailNumber} ${event.checkTypeName} ${dayjs(event.dateIn).format(FORMATS.DATE.DAY_MONTH_YEAR_COMPACT).toUpperCase()} - ${dayjs(event.dateOut).format(FORMATS.DATE.DAY_MONTH_YEAR_COMPACT).toUpperCase()} - ${event.status.charAt(0).toUpperCase() + event.status.slice(1).toLowerCase()}`}
                  </div>
                ))}
              </NotificationCollapseSync>
            );
          })}
        </div>
      </div>

      {!isFetching && items.length > 0 && (
        <TablePagination table={paginationTable} variant="default" customRowsPerPageText="Files per page" />
      )}
    </Box>
  );
}

export default Sync;
