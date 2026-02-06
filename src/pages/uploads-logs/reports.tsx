import { useEffect, useState } from 'react';

import { Box, Flex } from '@mantine/core';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import { Button, Loader, NotificationCollapse, TablePagination } from 'components';
import { REVISIONS } from 'constants/endpoints';
import { useReactQuery } from 'hooks';
import { kyRequest } from 'services';
import { emptyArray } from 'utils';
import downloadBlob from 'utils/dowload-blob/dowload-blob';

import { FORMATS } from '../../constants';

import UploadsLogsStyles from './uploads-logs-styles';

import type { UploadsLogsFilterStatus } from './uploads-logs-types';
import type { ApiResponse } from 'types';
import type { ReportLogGetParams, ReportsLogs } from 'types/api';

const { container, filterButton } = UploadsLogsStyles();

const statusMap: Record<string, 'success' | 'inProgress' | 'error'> = {
  SUCCESSFUL: 'success',
  PENDING: 'inProgress',
  FAILED: 'error',
  UPLOADED: 'inProgress',
  QUEUE: 'inProgress',
};

function Reports() {
  const initialPagination = {
    page: 0,
    pageSize: 10,
  };
  const [searchParamsByFilter, setSearchParamsByFilter] = useState<Record<UploadsLogsFilterStatus, ReportLogGetParams>>({
    all: { ...initialPagination, size: initialPagination.pageSize },
    success: { status: ['SUCCESSFUL'], ...initialPagination, size: initialPagination.pageSize },
    failed: { status: ['FAILED'], ...initialPagination, size: initialPagination.pageSize },
    inProgress: { status: ['IN_PROGRESS'], ...initialPagination, size: initialPagination.pageSize },
  });

  const [paginationState, setPaginationState] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const [statusFilter, setStatusFilter] = useState<UploadsLogsFilterStatus>('all');

  const searchParams = searchParamsByFilter[statusFilter];

  const { t } = useTranslation();

  const { response, isFetching } = useReactQuery<ApiResponse<ReportsLogs>>({
    url: REVISIONS.REPORT_LOGS,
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

    setPaginationState({ pageIndex: page, pageSize });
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
            const { id, status, type, downloadUrl } = item || {};
            const currentStatus = statusMap[status];
            let subtitle = 'In progress';

            if (currentStatus === 'success') {
              subtitle = dayjs(item.finishedAt).format(FORMATS.DATE.DAY_MONTH_YEAR_HOUR_TWO_DIGIT);
            }

            if (currentStatus === 'error') {
              subtitle = dayjs(item.startedAt).format(FORMATS.DATE.DAY_MONTH_YEAR_HOUR_TWO_DIGIT);
            }

            const onClickView = async () => {
              const response = await kyRequest({
                url: downloadUrl,
                skipAuth: true,
                timeout: Number(process.env.REGISTER_DOWNLOAD_TIMEOUT),
              });

              const blob = await response.blob();

              downloadBlob(blob, type, 'EXCEL');
            };

            return (
              <NotificationCollapse
                key={id}
                variant={currentStatus}
                title={type}
                subtitle={subtitle}
                onClickView={onClickView}
                download
              />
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

export default Reports;
