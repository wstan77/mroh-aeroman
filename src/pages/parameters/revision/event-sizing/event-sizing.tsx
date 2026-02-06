import { useState } from 'react';

import { Trans, useTranslation } from 'react-i18next';
import { LuFileX2 } from 'react-icons/lu';
import { VscError } from 'react-icons/vsc';
import { useParams } from 'react-router-dom';

import { Table } from 'components';
import { NOTIFICATION_CLOSE_TIME, PAGINATION } from 'constants/default';
import { PARAMETERS } from 'constants/endpoints';
import { useLockBackButton, useModal, useNotification, useReactMutate, useReactQuery } from 'hooks';
import { SearchSection } from 'pages/parameters/components';
import { revisionsStore } from 'store';
import { getSortSParams } from 'utils';

import { CustomerParametersStyles } from '../../general/customer/customer-parameters-styles';

import { initialEventSizingFormState, tableHeaders } from './event-sizing-data';
import EventSizingModal from './event-sizing-modal';

import type { EventSizingFormState } from './event-sizing-type';
import type { Row } from '@tanstack/react-table';
import type { ApiResponse, EventSizingForParametersGetParams, EventSizingParameters, SortCriteria } from 'types';

const { table } = CustomerParametersStyles();

function EventSizingParameter() {
  const [queryParams, setQueryParams] = useState<EventSizingForParametersGetParams>({ ...PAGINATION.FIVE_PAGE_SIZE });
  const [modalOpen, setModalOpen] = useState(false);
  const [formState, setFormState] = useState<EventSizingFormState>(initialEventSizingFormState);

  const { revisionId } = useParams();
  const { revisionCode } = revisionsStore.getState();

  const { t } = useTranslation();
  const { modal, isOpen } = useModal();
  const { modal: deleteErrorModal } = useModal();
  const { mutate } = useReactMutate();
  const { notification } = useNotification();

  const isAnyModalOpen = isOpen || modalOpen;

  useLockBackButton(isAnyModalOpen);

  const { response, isFetching, error, refetch } = useReactQuery<ApiResponse<EventSizingParameters>>({
    url: PARAMETERS.REVISIONS.BY_ID.DYNAMIC_EVENT_SIZING.INDEX(revisionId || ''),
    searchParams: {
      ...queryParams,
      page: queryParams?.pageIndex,
    },
  });

  const onSearchChange = (value: string) => {
    setQueryParams((prev) => ({
      ...prev,
      searchText: value,
      pageIndex: 0,
    }));
  };

  const onOrder = (input: SortCriteria) => {
    const { sortBy, sortDirection } = getSortSParams(input);

    setQueryParams((prev) => ({
      ...prev,
      sortBy,
      sortDirection,
    }));
  };

  const onCreateClick = () => {
    setFormState(initialEventSizingFormState);

    requestAnimationFrame(() => {
      setModalOpen(true);
    });
  };

  const onEditClick = (row: Row<EventSizingParameters>) => {
    setFormState({
      isNew: false,
      selectedEvent: row.original,
      values: {
        hangarName: row.original.hangarName,
        fleetTypeName: row.original.fleetTypeName,
        fleetTypeSize: row.original.fleetTypeSize.toString(),
      },
    });

    requestAnimationFrame(() => {
      setModalOpen(true);
    });
  };

  function handleOk({ onSuccessCallback }: { onSuccessCallback: () => void }) {
    onSuccessCallback();
  }

  const onDeleteClick = (row: Row<EventSizingParameters>) => {
    modal({
      logo: <LuFileX2 className="size-14 text-cardinal-700" />,
      title: t('texts.delete-modal-title'),
      content: <div className="pb-6 text-body-s-regular text-gray-600">{t('texts.delete-modal-content')}</div>,
      okButtonContent: t('texts.yes-delete'),
      onCancel: () => undefined,
      onOk: ({ onSuccessCallback }) => {
        mutate(
          {
            url: PARAMETERS.REVISIONS.BY_ID.DYNAMIC_EVENT_SIZING.DELETE(row?.original?.dynamicEventSizingId),
            method: 'DELETE',
            json: {
              id: row?.original?.dynamicEventSizingId,
            },
          },
          {
            onSettled: (_response, error) => {
              const data = error?.data;
              const message = Array.isArray(data?.message) ? data?.message.join(' ') : (data?.message ?? '');

              if (/associated with/i.test(message ?? '')) {
                deleteErrorModal({
                  variant: 'info',
                  logo: <VscError className="size-16 text-cardinal-700" />,
                  title: t('texts.notifications.prevent-deletion-failed-to-delete-title'),
                  subTitle: message,
                  onOk: handleOk,
                  okButtonContent: 'Cancel',
                });

                onSuccessCallback();

                return;
              }

              if (error) {
                notification({
                  variant: 'error',
                  content: (
                    <Trans
                      i18nKey="texts.notifications.failed-to-delete"
                      values={{
                        type: 'Event',
                        name: row?.original?.hangarName,
                      }}
                    />
                  ),
                  autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
                });

                onSuccessCallback();
              } else {
                notification({
                  variant: 'success',
                  content: (
                    <Trans
                      i18nKey="texts.notifications.deleted-successfully"
                      values={{
                        type: 'Event',
                        name: row?.original?.hangarName,
                      }}
                    />
                  ),
                  autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
                });

                refetch();
                onSuccessCallback();
              }
            },
          },
        );
      },
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <SearchSection
        setSearchValue={onSearchChange}
        SearchProps={{
          placeholder: t('pages.parameters.event-sizing.placeholder'),
        }}
        rightSection={[
          {
            type: 'download',
            ButtonProps: {
              searchText: queryParams.searchText || '',
              path: PARAMETERS.REVISIONS.BY_ID.DYNAMIC_EVENT_SIZING.INDEX(revisionId || ''),
              filename: 'event_sizing',
            },
          },
          { type: 'create', ButtonProps: { children: t('pages.parameters.event-sizing.create'), onClick: onCreateClick } },
        ]}
      />

      <Table
        className={table()}
        data={response?.data?.items}
        pagination={response?.data?.pagination}
        columns={tableHeaders}
        loading={isFetching}
        error={error}
        onPaginationChange={setQueryParams}
        actions={{
          onEdit: onEditClick,
          onDelete: onDeleteClick,
        }}
        orderHeaders={['hangarName', 'fleetTypeName', 'fleetTypeSize']}
        onOrder={onOrder}
      />

      {modalOpen && (
        <EventSizingModal
          open={modalOpen}
          setOpen={setModalOpen}
          invalidate={refetch}
          formState={formState}
          revisionId={revisionId || ''}
          revisionCode={revisionCode || ''}
        />
      )}
    </div>
  );
}

export default EventSizingParameter;
