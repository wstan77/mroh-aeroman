import { useCallback, useMemo, useState } from 'react';

import { t } from 'i18next';
import { Trans } from 'react-i18next';
import { LuFileX2 } from 'react-icons/lu';
import { useParams } from 'react-router-dom';

import { Table } from 'components';
import DEFAULT, { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { REVISIONS } from 'constants/endpoints';
import { useLockBackButton, useModal, useNotification, useReactMutate } from 'hooks';
import useReactQuery from 'hooks/use-react-query/use-react-query';
import { SearchSection } from 'pages/parameters/components';
import AddAdjustmentsModal from 'pages/revenue-options/components/add-adjustments-modal';
import { getSortSParams } from 'utils';

import { blhsAndRevenueAdjustmentColumns } from './blhs-and-revenue-adjustments-data';

import type { AdjustmentRecord } from './blhs-and-revenue-adjustments-data';
import type { BlhsAndRevenueAdjustmentsQueryParams } from './blhs-and-revenue-adjustments-types';
import type { InitialTableState, Row } from '@tanstack/react-table';
import type { UseReactMutateResponse } from 'hooks/use-react-mutate/use-react-mutate-types';
import type { RightSectionItem } from 'pages/parameters/components/search-section/search-section-types';
import type { ApiResponse, SortCriteria } from 'types';
import type { ApiError } from 'types/api/api';

function BlhsAndRevenueAdjustments() {
  const [idsToDelete, setIdsToDelete] = useState<string[]>([]);
  const [resetSelectionToken, setResetSelectionToken] = useState(0);
  const [openCreateModal, setOpenCreateModal] = useState<boolean>(false);
  const [queryParams, setQueryParams] = useState<BlhsAndRevenueAdjustmentsQueryParams>({
    ...DEFAULT.PAGINATION.FIVE_PAGE_SIZE,
  });
  const { modal, isOpen } = useModal();
  const { revisionId } = useParams();
  const { mutateAsync } = useReactMutate();
  const { notification } = useNotification();

  const isAnyModalOpened = isOpen || openCreateModal;

  useLockBackButton(isAnyModalOpened);

  const buildQueryParams = () => {
    const newParams = { ...queryParams };

    if (queryParams.sortBy) {
      newParams.sort = `${queryParams.sortBy},${queryParams.sortDirection}`;
    }

    return newParams;
  };

  const { response, refetch, isFetching } = useReactQuery<ApiResponse<AdjustmentRecord>>({
    url: REVISIONS.BY_ID.ADJUSTMENTS(revisionId ?? ''),
    searchParams: {
      ...buildQueryParams(),
      page: queryParams.pageIndex,
      size: queryParams.pageSize,
    },
  });

  const items = response?.data?.items;

  const hasData = (items?.length ?? 0) > 0;

  const tableInitialState: InitialTableState | undefined = useMemo(() => {
    return {
      columnPinning: {
        left: [
          t('pages.revenue-options.blhs-revenue-adjustments.table.headers.typeof-adjustment-id'),
          t('pages.revenue-options.blhs-revenue-adjustments.table.headers.year-id'),
        ],
      },
    };
  }, []);

  const orderHeaders = useMemo(
    () => [
      t('pages.revenue-options.blhs-revenue-adjustments.table.headers.typeof-adjustment-id'),
      t('pages.revenue-options.blhs-revenue-adjustments.table.headers.year-id'),
      t('pages.revenue-options.blhs-revenue-adjustments.table.headers.month-id'),
      t('pages.revenue-options.blhs-revenue-adjustments.table.headers.customer-code-id'),
      t('pages.revenue-options.blhs-revenue-adjustments.table.headers.tail-number-id'),
      t('pages.revenue-options.blhs-revenue-adjustments.table.headers.check-type-id'),
    ],
    [],
  );

  const columns = useMemo(() => {
    if (hasData) {
      return blhsAndRevenueAdjustmentColumns;
    }

    return blhsAndRevenueAdjustmentColumns.filter((col) => orderHeaders.includes(col.id as string));
  }, [orderHeaders, hasData]);

  const resetSelectionTableTrigger = () => {
    setResetSelectionToken((x) => x + 1);
  };

  const onSelectRow = useCallback(
    (rows: Row<AdjustmentRecord>[]) => {
      const selectedNowOnPage = new Set(rows.map((r) => r.original.adjustmentId));
      const currentPageIds = new Set((items ?? []).map((it) => it.adjustmentId));

      setIdsToDelete((prev) => {
        const next = new Set(prev);

        for (const id of currentPageIds) {
          if (!selectedNowOnPage.has(id)) {
            next.delete(id);
          }
        }

        for (const id of selectedNowOnPage) {
          next.add(id);
        }

        return Array.from(next);
      });
    },
    [items],
  );

  const onSearchChange = useCallback((value: string) => {
    setQueryParams((prev) => ({
      ...prev,
      searchText: value,
      pageIndex: 0,
    }));
  }, []);

  const onOrder = useCallback((input: SortCriteria) => {
    const { sortBy, sortDirection } = getSortSParams(input);

    setQueryParams((prev) => ({
      ...prev,
      sortBy,
      sortDirection,
    }));
  }, []);

  const onClickAddAdjustment = useCallback(() => {
    setOpenCreateModal(true);
  }, []);

  const getSingleDeletionMessage = (deletedIds?: number, noDeletedIds?: number) => {
    if (deletedIds && deletedIds === 1) {
      return 'texts.notifications.single-delete-adjustment';
    }

    if (noDeletedIds && noDeletedIds === 1) {
      return 'texts.notifications.single-not-delete-adjustment';
    }
  };

  const getMultipleDeletionMessage = (deletedIds?: number, noDeletedIds?: number) => {
    if (deletedIds && deletedIds > 0) {
      return 'texts.notifications.multiple-delete-adjustment';
    }

    if (noDeletedIds && noDeletedIds > 0) {
      return 'texts.notifications.multiple-not-delete-adjustment';
    }
  };

  const onDeleteClick = (row: Row<AdjustmentRecord>) => {
    const { adjustmentId } = row?.original ?? {};

    modal({
      variant: 'info',
      logo: <LuFileX2 className="size-16 text-cardinal-700" />,
      title: t('components.delete-modal.title'),
      content: t('components.delete-modal.subtitle'),
      okButtonContent: t('components.delete-modal.confirm'),
      onOk: async ({ onSuccessCallback }) => {
        const adjustmentIds = idsToDelete.length > 0 ? idsToDelete : [adjustmentId];

        await mutateAsync(
          {
            url: REVISIONS.BY_ID.ADJUSTMENTS(revisionId ?? ''),
            method: 'DELETE',
            json: { adjustmentIds },
          },
          {
            onSettled: (resp: any | undefined, error: UseReactMutateResponse<ApiError> | null) => {
              if (error?.data) {
                notification({
                  variant: 'error',
                  content: error?.data?.details?.[0] || error?.data.message,
                  autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
                });

                onSuccessCallback();

                return;
              }

              const { deletedCount, notDeletedCount } = resp?.data ?? { deletedCount: undefined, notDeletedCount: undefined };

              if (adjustmentIds.length === 1) {
                notification({
                  variant: 'success',
                  content: (
                    <Trans
                      i18nKey={getSingleDeletionMessage(deletedCount, notDeletedCount)}
                      values={{
                        deletedCount,
                        notDeletedCount,
                      }}
                    />
                  ),

                  autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
                });
              } else {
                notification({
                  variant: 'success',
                  content: (
                    <Trans
                      i18nKey={getMultipleDeletionMessage(undefined, notDeletedCount)}
                      values={{
                        deletedCount,
                        notDeletedCount,
                      }}
                    />
                  ),

                  autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
                });

                notification({
                  variant: 'success',
                  content: (
                    <Trans
                      i18nKey={getMultipleDeletionMessage(deletedCount, undefined)}
                      values={{
                        deletedCount,
                        notDeletedCount,
                      }}
                    />
                  ),

                  autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
                });
              }

              resetSelectionTableTrigger();
              setIdsToDelete([]);

              refetch();
              onSuccessCallback();
            },
          },
        );
      },
      onCancel: () => {},
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <SearchSection
        setSearchValue={onSearchChange}
        SearchProps={{
          placeholder: t('pages.revenue-options.blhs-revenue-adjustments.fields.placeholders.search-adjustment'),
        }}
        rightSection={[
          ...(idsToDelete.length > 0
            ? [
                {
                  type: 'delete',
                  ButtonProps: { onClick: (row) => onDeleteClick(row as any) },
                } as RightSectionItem,
              ]
            : []),
          {
            type: 'download',
            ButtonProps: {
              searchText: queryParams.searchText || '',
              path: REVISIONS.BY_ID.ADJUSTMENTS(revisionId ?? ''),
              filename: 'Adjustment',
            },
          },
          {
            type: 'create',
            ButtonProps: {
              children: t('pages.revenue-options.blhs-revenue-adjustments.buttons.add-adjustment'),
              onClick: onClickAddAdjustment,
            },
          },
        ]}
      />

      <Table
        getRowId={(row) => row.adjustmentId}
        columns={columns}
        data={response?.data?.items}
        pagination={response?.data?.pagination}
        onPaginationChange={setQueryParams}
        orderHeaders={orderHeaders}
        loading={isFetching}
        initialState={tableInitialState}
        onOrder={onOrder}
        onSelectRow={onSelectRow}
        resetRowListener={resetSelectionToken}
        actions={{ onDelete: onDeleteClick }}
      />

      <AddAdjustmentsModal open={openCreateModal} setOpen={setOpenCreateModal} revisionId={revisionId || ''} />
    </div>
  );
}

export default BlhsAndRevenueAdjustments;
