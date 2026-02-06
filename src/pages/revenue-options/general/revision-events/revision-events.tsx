import { useCallback, useMemo, useState } from 'react';

import dayjs from 'dayjs';
import { t } from 'i18next';
import { Trans } from 'react-i18next';
import { LuFileX2 } from 'react-icons/lu';
import { useParams } from 'react-router-dom';

import { Table } from 'components';
import DEFAULT, { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { DYNAMIC_VIEW, EVENTS, REVISIONS } from 'constants/endpoints';
import { DATE } from 'constants/formats';
import { useLockBackButton, useModal, useNotification, useReactMutate } from 'hooks';
import useReactQuery from 'hooks/use-react-query/use-react-query';
import { SearchSection } from 'pages/parameters/components';
import CreateOrUpdateEventsModal from 'pages/revenue-options/components/create-or-update-events';
import { getSortSParams } from 'utils';

import { revisionEventColumns } from './revision-events-data';

import type { RevisionEvent } from './revision-events-data';
import type { RevisionEventQueryParams } from './revision-events-types';
import type { DatesRangeValue, DateValue } from '@mantine/dates';
import type { InitialTableState, Row } from '@tanstack/react-table';
import type { RightSectionItem } from 'pages/parameters/components/search-section/search-section-types';
import type { ApiResponse, Revision, SortCriteria } from 'types';

interface RevisionEventsProps {
  revision?: Revision;
}

function RevisionEvents(props: RevisionEventsProps) {
  const { revision } = props;
  const [openCreateOrUpdateModal, setOpenCreateOrUpdateModal] = useState<boolean>(false);
  const [idsToDelete, setIdsToDelete] = useState<string[]>([]);
  const [queryParams, setQueryParams] = useState<RevisionEventQueryParams>({
    ...DEFAULT.PAGINATION.FIVE_PAGE_SIZE,
  });
  const { modal, isOpen } = useModal();
  const { revisionId } = useParams();
  const [resetSelectionToken, setResetSelectionToken] = useState(0);

  const isAnyModalOpen = isOpen || openCreateOrUpdateModal;

  const { mutateAsync } = useReactMutate();
  const { notification } = useNotification();

  useLockBackButton(isAnyModalOpen);

  const buildQueryParams = () => {
    const newParams = { ...queryParams };

    const dateIn = newParams.searchByDate;

    if (dateIn && !Number.isNaN(Date.parse(dateIn))) {
      newParams.dateIn = dateIn;
    } else {
      delete newParams.dateIn;
    }

    delete newParams.searchByDate;

    if (queryParams.sortBy) {
      newParams.sort = `${queryParams.sortBy},${queryParams.sortDirection}`;
    }

    return newParams;
  };

  const { response, refetch } = useReactQuery<ApiResponse<RevisionEvent>>({
    url: REVISIONS.BY_ID.SEARCH(revisionId ?? ''),
    searchParams: {
      ...buildQueryParams(),
      page: queryParams.pageIndex,
      size: queryParams.pageSize,
    },
  });

  const items = response?.data?.items;

  const hasData = (items?.length ?? 0) > 0;

  const tableInitialState: InitialTableState | undefined = useMemo(() => {
    if (!hasData) {
      return undefined;
    }

    return {
      columnPinning: {
        left: [t('pages.revenue-options.revision-events.table.headers.date-in-id')],
      },
    };
  }, [hasData]);

  const orderHeaders = useMemo(
    () => [
      t('pages.revenue-options.revision-events.table.headers.customer-code-id'),
      t('pages.revenue-options.revision-events.table.headers.customer-line-id'),
      t('pages.revenue-options.revision-events.table.headers.check-type-id'),
      t('pages.revenue-options.revision-events.table.headers.additional-information-id'),
      t('pages.revenue-options.revision-events.table.headers.ship-number-id'),
      t('pages.revenue-options.revision-events.table.headers.tail-number-id'),
      t('pages.revenue-options.revision-events.table.headers.date-in-id'),
    ],
    [],
  );

  const columns = useMemo(() => {
    if (hasData) {
      return revisionEventColumns;
    }

    return revisionEventColumns.filter((col) => orderHeaders.includes(col.id as string));
  }, [orderHeaders, hasData]);

  const onSearchChange = useCallback((value: string, key: keyof RevisionEventQueryParams) => {
    setQueryParams((prev) => ({
      ...prev,
      [key]: value,
      pageIndex: 0,
    }));
  }, []);

  const onDateChange = (value: DateValue | DatesRangeValue | Date[]) => {
    const date = value as DateValue;

    setQueryParams((prev) => ({
      ...prev,
      searchByDate: dayjs(date).format(DATE.YEAR_MONTH_DAY_DASH),
    }));
  };

  const onOrder = useCallback((input: SortCriteria) => {
    const { sortBy, sortDirection } = getSortSParams(input);

    setQueryParams((prev) => ({
      ...prev,
      sortBy,
      sortDirection,
    }));
  }, []);

  const resetSelectionTableTrigger = () => {
    setResetSelectionToken((x) => x + 1);
  };

  const handleDeleteSingleEvent = async (eventId: string, onSuccessCallback: () => void) => {
    if (!items) {
      return;
    }

    const event = items.find((i) => i.eventId === eventId);

    await mutateAsync(
      {
        url: EVENTS.DELETE(eventId),
        method: 'DELETE',
      },
      {
        onSettled: (_, error) => {
          if (error?.data) {
            notification({
              variant: 'error',
              content: error?.data?.details?.[0] || error?.data.message,
              autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
            });

            onSuccessCallback();
          } else {
            notification({
              variant: 'success',
              content: (
                <Trans
                  i18nKey="texts.notifications.register-deleted"
                  values={{
                    type: t('pages.dynamic-view.create-event.event'),
                    name: `${event?.customerCode}  ${event?.checkType} ${event?.tailNumber}`,
                  }}
                />
              ),

              autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
            });
          }

          refetch();
          onSuccessCallback();
        },
      },
    );
  };

  const onDeleteClick = useCallback(
    async (row: Row<RevisionEvent>) => {
      const { eventId } = row?.original ?? {};

      if (eventId) {
        setIdsToDelete([]);

        modal({
          logo: <LuFileX2 className="size-14 text-cardinal-700" />,
          title: t('pages.dynamic-view.delete-event.title'),
          content: <div className="pb-6 text-body-s-regular text-gray-600">{t('pages.dynamic-view.delete-event.message')}</div>,
          okButtonContent: t('texts.delete'),
          onCancel: () => undefined,
          onOk: ({ onSuccessCallback }) => handleDeleteSingleEvent(eventId, onSuccessCallback),
        });
      }

      if (idsToDelete?.length > 0) {
        modal({
          variant: 'info',
          logo: <LuFileX2 className="size-16 text-cardinal-700" />,
          title: t('components.delete-modal.title'),
          content: t('components.delete-modal.subtitle'),
          okButtonContent: t('components.delete-modal.delete'),
          onOk: async ({ onSuccessCallback }) => {
            await mutateAsync(
              {
                url: DYNAMIC_VIEW.BULK_DELETE(),
                method: 'DELETE',
                json: {
                  eventIds: idsToDelete,
                },
              },
              {
                onSettled: (_, error) => {
                  if (error?.data) {
                    notification({
                      variant: 'error',
                      content: error?.data?.details?.[0] || error?.data.message,
                      autoCloseDuration: DEFAULT.NOTIFICATION_CLOSE_TIME.DEFAULT,
                    });

                    onSuccessCallback();
                  } else {
                    notification({
                      variant: 'success',
                      content: (
                        <Trans
                          i18nKey="texts.notifications.bulk-delete"
                          values={{
                            total: idsToDelete.length,
                          }}
                        />
                      ),

                      autoCloseDuration: DEFAULT.NOTIFICATION_CLOSE_TIME.DEFAULT,
                    });

                    resetSelectionTableTrigger();
                    setIdsToDelete([]);

                    refetch();
                    onSuccessCallback();
                  }
                },
              },
            );
          },
          onCancel: () => {},
        });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [modal, idsToDelete, handleDeleteSingleEvent],
  );

  const onSelectRow = useCallback(
    (rows: Row<RevisionEvent>[]) => {
      const selectedNowOnPage = new Set(rows.map((r) => r.original.eventId));
      const currentPageIds = new Set((items ?? []).map((it) => it.eventId));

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

  const onClickCreateOrUpdate = useCallback(() => {
    setOpenCreateOrUpdateModal(true);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-3">
        <div className="flex flex-1">
          <SearchSection
            setDate={onDateChange}
            DateProps={{
              placeholder: t('pages.revenue-options.revision-events.placeholders.filter-by-date'),
              classNames: { wrapper: 'm-0', root: '!min-w-[226px]' },
            }}
            setSearchValue={(value) => onSearchChange(value, 'searchText')}
            SearchProps={{
              placeholder: t('pages.revenue-options.revision-events.placeholders.search-events'),
            }}
            rightSection={[
              ...(idsToDelete.length > 0
                ? [
                    {
                      type: 'delete',
                      ButtonProps: { onClick: onDeleteClick as unknown as React.MouseEventHandler<HTMLButtonElement> },
                    } as RightSectionItem,
                  ]
                : []),
              {
                type: 'download',
                ButtonProps: {
                  searchText: queryParams.searchText || '',
                  path: revisionId ? REVISIONS.BY_ID.EVENTS_DOWNLOAD(revisionId) : '',
                  filename: 'revisionEvents',
                },
              },
              {
                type: 'create',
                ButtonProps: {
                  children: t('pages.revenue-options.revision-events.buttons.add-or-update-event'),
                  onClick: onClickCreateOrUpdate,
                },
              },
            ]}
          />
        </div>
      </div>

      {hasData && (
        <Table
          getRowId={(row) => row.id}
          columns={columns}
          data={items}
          pagination={response?.data?.pagination}
          onPaginationChange={setQueryParams}
          orderHeaders={orderHeaders}
          initialState={tableInitialState}
          onOrder={onOrder}
          onSelectRow={onSelectRow}
          resetRowListener={resetSelectionToken}
          actions={{ onDelete: onDeleteClick }}
        />
      )}

      <CreateOrUpdateEventsModal
        open={openCreateOrUpdateModal}
        setOpen={setOpenCreateOrUpdateModal}
        revision={revision}
        invalidate={refetch}
        revisionId={revisionId || ''}
      />
    </div>
  );
}

export default RevisionEvents;
