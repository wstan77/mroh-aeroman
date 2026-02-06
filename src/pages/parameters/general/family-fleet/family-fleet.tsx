import { useState } from 'react';

import { Trans, useTranslation } from 'react-i18next';
import { LuFileX2 } from 'react-icons/lu';
import { VscError } from 'react-icons/vsc';

import { RestrictedAccessModal, Table } from 'components';
import { NOTIFICATION_CLOSE_TIME, PAGINATION, ROLES } from 'constants/default';
import { PARAMETERS } from 'constants/endpoints';
import { useHasPermission, useLockBackButton, useModal, useNotification, useReactMutate, useReactQuery } from 'hooks';
import { SearchSection } from 'pages/parameters/components';
import { getSortSParams, isEmpty } from 'utils';

import { familyFleetInitialFormState, tableHeaders } from './family-fleet-data';
import FamilyFleetModal from './family-fleet-modal';

import type { FamilyFleetDeleteResponse, FamilyFleetFormState } from './family-fleet-types';
import type { Row } from '@tanstack/react-table';
import type { ApiResponse, CustomerForFamilyFleet, FleetTypeForParametersGetParams, SortCriteria } from 'types';

function FamilyFleetParameters() {
  const [queryParams, setQueryParams] = useState<FleetTypeForParametersGetParams>({ ...PAGINATION.FIVE_PAGE_SIZE });
  const [formState, setFormState] = useState<FamilyFleetFormState>(familyFleetInitialFormState);

  const [openModal, setOpenModal] = useState(false);

  const { t } = useTranslation();
  const { modal, isOpen } = useModal();
  const { modal: deleteErrorModal } = useModal();
  const { notification } = useNotification();
  const { mutate } = useReactMutate<FamilyFleetDeleteResponse>();
  const hasPermission = useHasPermission([ROLES.PARAMETERS.MANAGE]);

  const isAnyModalOpened = isOpen || openModal;

  useLockBackButton(isAnyModalOpened);

  const {
    response: { data: { items = [], pagination } = {} } = {},
    error,
    isFetching,
    refetch,
  } = useReactQuery<ApiResponse<CustomerForFamilyFleet>>({
    url: PARAMETERS.FAMILY_FLEET.INDEX,
    searchParams: {
      ...queryParams,
      page: queryParams.pageIndex,
    },
  });

  const onCreateClick = () => {
    setFormState(familyFleetInitialFormState);
    setOpenModal(true);
  };

  const onOrder = (input: SortCriteria) => {
    const { sortBy, sortDirection } = getSortSParams(input);

    setQueryParams((prev) => ({
      ...prev,
      sortBy,
      sortDirection,
    }));
  };

  const onSearchChange = (value: string) => {
    setQueryParams((prev) => ({
      ...prev,
      searchText: value,
      pageIndex: 0,
    }));
  };

  const onEditClick = (row: Row<CustomerForFamilyFleet>) => {
    setFormState({
      isNew: false,
      selectedFamilyFleetId: row.original.id,
      values: {
        aircraftManufacturer: row.original.aircraftManufacturer,
        familyFleetName: row.original.familyFleetName,
        bodyType: row.original.bodyType,
      },
    });

    setOpenModal(true);
  };

  function handleOk({ onSuccessCallback }: { onSuccessCallback: () => void }) {
    onSuccessCallback();
  }

  const onDeleteClick = (row: Row<CustomerForFamilyFleet>) => {
    modal({
      logo: <LuFileX2 className="size-14 text-cardinal-700" />,
      title: t('texts.delete-modal-title'),
      content: <div className="pb-6 text-body-s-regular text-gray-600">{t('texts.delete-modal-content')}</div>,
      okButtonContent: t('texts.yes-delete'),
      onCancel: () => undefined,
      onOk: ({ onSuccessCallback }) => {
        mutate(
          {
            url: PARAMETERS.FAMILY_FLEET.DELETE,
            method: 'PUT',
            json: {
              familyFleetIds: [row?.original?.id],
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
                        type: t('pages.parameters.family-fleet'),
                        name: row?.original?.familyFleetName,
                      }}
                    />
                  ),
                  autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
                });

                onSuccessCallback();
              } else {
                const { deletedFamilyFleetsIds } = (_response?.data || {}) as FamilyFleetDeleteResponse;

                if (isEmpty(deletedFamilyFleetsIds)) {
                  deleteErrorModal({
                    variant: 'info',
                    logo: <VscError className="size-16 text-cardinal-700" />,
                    title: t('pages.parameters.unable-to-delete'),
                    subTitle: t('components.delete-modal.register-delete-error-content'),
                  });

                  onSuccessCallback();

                  return;
                }

                notification({
                  variant: 'success',
                  content: (
                    <Trans
                      i18nKey="texts.notifications.deleted-successfully"
                      values={{
                        type: t('pages.parameters.family-fleet'),
                        name: row?.original?.familyFleetName,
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

  const actions = hasPermission
    ? {
        onEdit: onEditClick,
        onDelete: onDeleteClick,
      }
    : undefined;

  return (
    <div className="flex flex-col gap-4">
      <SearchSection
        setSearchValue={onSearchChange}
        SearchProps={{
          placeholder: t('pages.parameters.search-family-fleet'),
        }}
        rightSection={[
          {
            type: 'download',
            ButtonProps: {
              searchText: queryParams.searchText || '',
              path: PARAMETERS.FAMILY_FLEET.INDEX,
              filename: 'FamilyFleet',
            },
          },
          {
            type: 'create',
            ButtonProps: { children: t('pages.parameters.add-family-fleet'), onClick: onCreateClick, disabled: !hasPermission },
          },
        ]}
      />

      <Table
        columns={tableHeaders}
        data={items}
        pagination={pagination}
        loading={isFetching}
        error={error}
        onPaginationChange={setQueryParams}
        orderHeaders={[
          t('pages.parameters.table-header-aircraft-manufacturer-id'),
          t('pages.parameters.table-header-family-fleet-name-id'),
          t('pages.parameters.table-header-body-type-id'),
        ]}
        actions={actions}
        onOrder={onOrder}
      />

      {hasPermission && openModal && (
        <FamilyFleetModal open={openModal} setOpen={setOpenModal} formState={formState} invalidate={refetch} />
      )}

      {!hasPermission && <RestrictedAccessModal open={openModal} setOpen={setOpenModal} />}
    </div>
  );
}

export default FamilyFleetParameters;
