/* eslint-disable style/operator-linebreak */
import { useEffect, useState } from 'react';

import { Box, Flex } from '@mantine/core';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { Button, Loader, NotificationCollapse, TablePagination } from 'components';
import { PARAMETERS } from 'constants/endpoints';
import { ROUTES } from 'constants/routes';
import { useReactQuery } from 'hooks';
import { revisionsStore } from 'store';
import { emptyArray } from 'utils';

import { uploadsLogsMapper } from './uploads-logs-data';
import UploadsLogsStyles from './uploads-logs-styles';

import type { UploadsLogsFilterStatus } from './uploads-logs-types';
import type { ApiResponse } from 'types';
import type { ImportLog, ImportLogGetParams } from 'types/api/parameters/import-logs';

const { container, filterButton } = UploadsLogsStyles();

const {
  setCurrentTab,
  setCurrentSubmenuTab,
  setSelectedRevision,
  setSelectedRevisionId,
  setCurrentRevenueOptionTab,
  setOpcoImage,
  setOpcoId,
  setOpcoCode,
  setRevisionCode,
} = revisionsStore.getState();

function Upload() {
  const initialPagination = {
    page: 0,
    pageSize: 10,
  };
  const [searchParamsByFilter, setSearchParamsByFilter] = useState<Record<UploadsLogsFilterStatus, ImportLogGetParams>>({
    all: { ...initialPagination },
    success: { states: ['COMPLETED'], ...initialPagination },
    failed: { states: ['FAILED', 'VALIDATION_FAILED'], ...initialPagination },
    inProgress: { states: ['PROCESSING', 'UPLOADED', 'CREATED'], ...initialPagination },
  });

  const [paginationState, setPaginationState] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const [statusFilter, setStatusFilter] = useState<UploadsLogsFilterStatus>('all');

  const searchParams = searchParamsByFilter[statusFilter];

  const { t } = useTranslation();
  const navigate = useNavigate();

  const { response, isFetching } = useReactQuery<ApiResponse<ImportLog>>({
    url: PARAMETERS.IMPORT_LOGS.INDEX,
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
            const {
              importLogId,
              description,
              fileName,
              state,
              opcoCode,
              opcoId,
              opcoName,
              revisionCode,
              revisionId,
              revisionName,
            } = item || {};

            const { errorRows = emptyArray } = description || {};

            const isAError = (state as string) === 'VALIDATION_FAILED' || (state as string) === 'FAILED';

            const hasError = errorRows.length > 0 || isAError;

            const errorState = hasError ? 'error' : 'success';

            const variant = state === 'UPLOADED' || state === 'PROCESSING' || state === 'CREATED' ? 'inProgress' : errorState;

            const shouldDisplayTotal = description?.uploadDetails?.totalSuccessfulRecords && state === 'COMPLETED';
            const descriptionText = shouldDisplayTotal
              ? t('pages.uploads-logs.rows.texts.success-line', { total: description.uploadDetails?.totalSuccessfulRecords })
              : 'Description';

            const onClickView = () => {
              const { currentSubmenuTab, currentTab } = uploadsLogsMapper[item.entity] || {};

              if (!currentSubmenuTab || !currentTab) {
                return;
              }

              setCurrentSubmenuTab(currentSubmenuTab);
              setCurrentTab(currentTab);

              if (currentSubmenuTab === 'blhs-revenue-adjustments' || currentTab === 'events-management') {
                setSelectedRevisionId(revisionId);
                setOpcoImage(opcoName);
                setOpcoId(opcoId);
                setOpcoCode(opcoCode);
                setRevisionCode(revisionCode);
                setSelectedRevision(revisionName);
                setCurrentRevenueOptionTab(currentTab);
                setCurrentSubmenuTab(currentSubmenuTab);
                navigate(`/revision/${revisionId}/revenue-options`);

                return;
              }

              if (currentSubmenuTab === t('pages.parameters.event-sizing.title')) {
                const successfulRows = item.description?.successfulRows;
                const isSuccessfulRowValid = Array.isArray(successfulRows) && successfulRows.length > 0;
                const isRecordExist = Array.isArray(successfulRows[0]?.records) && successfulRows[0].records.length > 0;
                const isValidRevision = isSuccessfulRowValid && isRecordExist;
                const revisionId = isValidRevision ? successfulRows[0].records[0]?.record?.revisionId : null;

                if (revisionId) {
                  setSelectedRevisionId(revisionId);

                  return navigate(ROUTES.REVISION.BY_ID.PARAMETERS.replace(':revisionId', revisionId));
                }
              }

              navigate(ROUTES.PARAMETERS);
            };

            return (
              <NotificationCollapse
                key={importLogId}
                variant={variant}
                title={fileName}
                subtitle={descriptionText}
                onClickView={onClickView}>
                {errorRows.map((errorRow) => {
                  const { errors = emptyArray } = errorRow || {};

                  return errors.map((error) => {
                    const { message, row } = error || {};
                    const key = `${importLogId}-${row}`;

                    return (
                      <div key={key} className="flex flex-col gap-2 text-caption-regular text-gray-600">
                        {t('pages.uploads-logs.rows.texts.error-line', { line: row, message })}
                      </div>
                    );
                  });
                })}
              </NotificationCollapse>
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

export default Upload;
