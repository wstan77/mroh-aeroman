import { useState } from 'react';

import { Trans, useTranslation } from 'react-i18next';
import { LuFileX2 } from 'react-icons/lu';
import { VscError } from 'react-icons/vsc';

import { Table } from 'components';
import { NOTIFICATION_CLOSE_TIME, PAGINATION } from 'constants/default';
import { PARAMETERS } from 'constants/endpoints';
import { useLockBackButton, useModal, useNotification, useReactMutate, useReactQuery } from 'hooks';
import { SearchSection } from 'pages/parameters/components';
import { getSortSParams } from 'utils';

import { aircraftColumns, initialAircraftFormState } from './aircraft-data';
import AircraftModal from './aircraft-modal';

import type { AircraftFormState, AirCraftQueryParams } from './aircraft-types';
import type { Row } from '@tanstack/react-table';
import type { Aircraft as AircraftType, ApiResponse, SortCriteria } from 'types';

function Aircraft() {
  const [queryParams, setQueryParams] = useState<AirCraftQueryParams>({ ...PAGINATION.FIVE_PAGE_SIZE });
  const [open, setOpen] = useState(false);
  const [formState, setFormState] = useState<AircraftFormState>(initialAircraftFormState);

  const { t } = useTranslation();
  const { modal, isOpen } = useModal();
  const { modal: deleteErrorModal } = useModal();
  const { notification } = useNotification();
  const { mutate } = useReactMutate();

  const isAnyModalOpened = isOpen || open;

  useLockBackButton(isAnyModalOpened);

  const { response, isFetching, error, refetch } = useReactQuery<ApiResponse<AircraftType>>({
    url: PARAMETERS.AIRCRAFT.DATA,
    searchParams: {
      ...queryParams,
      page: queryParams.pageIndex,
    },
  });

  const onSearchChange = (value: string) => {
    setQueryParams((prev) => ({
      ...prev,
      searchText: value,
      pageIndex: 0,
    }));
  };

  const onCreateClick = () => {
    setOpen(true);
    setFormState(initialAircraftFormState);
  };

  const onEditClick = (aircraft: Row<AircraftType>) => {
    setFormState({
      isNew: false,
      selectedAircraft: aircraft.original,
      values: {
        fleetTypeId: aircraft.original.fleetTypeName,
        manufacturerDate: new Date(aircraft.original.manufacturerDate),
        shipNumber: aircraft.original.shipNumber,
        tailNumber: aircraft.original.tailNumber,
      },
    });

    setOpen(true);
  };

  function handleOk({ onSuccessCallback }: { onSuccessCallback: () => void }) {
    onSuccessCallback();
  }

  const onDeleteClick = (row?: Row<AircraftType>) => {
    modal({
      logo: <LuFileX2 className="size-14 text-cardinal-700" />,
      title: t('texts.delete-modal-title'),
      content: <div className="pb-6 text-body-s-regular text-gray-600">{t('texts.delete-modal-content')}</div>,
      okButtonContent: t('texts.yes-delete'),
      onCancel: () => undefined,
      onOk: ({ onSuccessCallback }) => {
        mutate(
          {
            url: PARAMETERS.AIRCRAFT.DELETE,
            method: 'PUT',
            json: {
              aircraftIds: [row?.original?.aircraftId],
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
                        type: t('pages.parameters.airCraft'),
                        name: row?.original.tailNumber,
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
                        type: t('pages.parameters.airCraft'),
                        name: row?.original.tailNumber,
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

  const onOrder = (input: SortCriteria) => {
    const { sortBy, sortDirection } = getSortSParams(input);

    setQueryParams((prev) => ({
      ...prev,
      sortBy,
      sortDirection,
    }));
  };

  return (
    <div className="flex flex-col gap-4">
      <SearchSection
        setSearchValue={onSearchChange}
        SearchProps={{
          placeholder: t('pages.parameters.aircraft.search-placeholder'),
        }}
        rightSection={[
          {
            type: 'download',
            ButtonProps: {
              searchText: queryParams.searchText || '',
              path: PARAMETERS.AIRCRAFT.DATA,
              filename: 'Aircraft',
            },
          },
          {
            type: 'create',
            ButtonProps: {
              children: t('pages.parameters.aircraft.add-aircraft'),
              onClick: onCreateClick,
            },
          },
        ]}
      />

      <Table
        columns={aircraftColumns}
        data={response?.data?.items}
        pagination={response?.data?.pagination}
        onPaginationChange={setQueryParams}
        error={error}
        loading={isFetching}
        orderHeaders={['tailNumber', 'shipNumber', 'fleetTypeName', 'manufacturerDate']}
        onOrder={onOrder}
        actions={{
          onEdit: onEditClick,
          onDelete: onDeleteClick,
        }}
      />

      {open && <AircraftModal open={open} setOpen={setOpen} invalidate={refetch} formState={formState} />}
    </div>
  );
}

export default Aircraft;
