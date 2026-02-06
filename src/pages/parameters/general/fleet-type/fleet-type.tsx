import { useState } from 'react';

import { Trans, useTranslation } from 'react-i18next';
import { LuFileX2 } from 'react-icons/lu';
import { VscError } from 'react-icons/vsc';

import { RestrictedAccessModal, Table } from 'components';
import { NOTIFICATION_CLOSE_TIME, PAGINATION, ROLES } from 'constants/default';
import { PARAMETERS } from 'constants/endpoints';
import { useHasPermission, useLockBackButton, useModal, useNotification, useReactMutate, useReactQuery } from 'hooks';
import { SearchSection } from 'pages/parameters/components';
import { getSortSParams, isEmpty, transformPatternBlobToImage } from 'utils';

import { CustomerParametersStyles } from '../customer/customer-parameters-styles';

import { fleetTypeParametersInitialFormState, tableHeaders } from './fleet-type-data';
import FleetTypeModal from './fleet-type-modal';

import type { FleetTypeDeleteResponse, FleetTyperParametersFormState } from './fleet-type-types';
import type { Row } from '@tanstack/react-table';
import type { SelectPatternOption } from 'components';
import type { ApiResponse, CustomerForFleetType, FleetTypeForParametersGetParams, Pattern, SortCriteria } from 'types';

const { table } = CustomerParametersStyles();

function FleetTypeParameters() {
  const [queryParams, setQueryParams] = useState<FleetTypeForParametersGetParams>({ ...PAGINATION.FIVE_PAGE_SIZE });
  const [openModal, setOpenModal] = useState(false);
  const [formState, setFormState] = useState<FleetTyperParametersFormState>(fleetTypeParametersInitialFormState);
  const [patternOptions, setPatternOptions] = useState<SelectPatternOption<Pattern>[]>([]);
  const hasPermission = useHasPermission([ROLES.PARAMETERS.MANAGE]);

  const { t } = useTranslation();
  const { modal, isOpen } = useModal();
  const { modal: deleteErrorModal } = useModal();
  const { notification } = useNotification();

  const isAnyModalOpened = isOpen || openModal;

  useLockBackButton(isAnyModalOpened);

  const { mutate } = useReactMutate<FleetTypeDeleteResponse>();

  const { response, isFetching, error, refetch } = useReactQuery<ApiResponse<CustomerForFleetType>>({
    url: PARAMETERS.FLEET_TYPE.INDEX,
    searchParams: {
      ...queryParams,
      page: queryParams.pageIndex,
    },
  });

  useReactQuery<ApiResponse<Pattern>>({
    url: PARAMETERS.PATTERNS_FLEET_TYPES.INDEX,
    searchParams: {
      page: 0,
      pageSize: 100,
    },

    onSuccess: async (response) => {
      if (response.data?.items) {
        const imagePromises = response.data.items.map(async (item) => {
          const imageUrl = await transformPatternBlobToImage(item.blobUrl);

          return {
            id: item.patternId,
            name: item.patternName,
            value: item.patternId,
            imageUrl,
          };
        });

        const options = await Promise.all(imagePromises);

        setPatternOptions(options);
      }
    },
    onError: () => {
      setPatternOptions([]);
    },
    enabled: !patternOptions.length,
  });

  const onCreateClick = () => {
    setFormState({
      ...fleetTypeParametersInitialFormState,
      patternOptions: patternOptions ?? [],
    });

    setOpenModal(true);
  };

  const onSearchChange = (value: string) => {
    setQueryParams((prev) => ({
      ...prev,
      searchText: value,
      pageIndex: 0,
    }));
  };

  const onEditClick = (row: Row<CustomerForFleetType>) => {
    const { original } = row;

    setFormState({
      isNew: false,
      selectedFleetType: original,
      patternOptions: patternOptions ?? [],
      values: {
        familyFleetName: original.familyFleetName,
        fleetTypeName: original.fleetTypeName,
        patternId: original.patternId,
        description: original.description,
      },
    });

    setOpenModal(true);
  };

  function handleOk({ onSuccessCallback }: { onSuccessCallback: () => void }) {
    onSuccessCallback();
  }

  const onDeleteClick = (row: Row<CustomerForFleetType>) => {
    modal({
      logo: <LuFileX2 className="size-14 text-cardinal-700" />,
      title: t('texts.delete-modal-title'),
      content: <div className="pb-6 text-body-s-regular text-gray-600">{t('texts.delete-modal-content')}</div>,
      okButtonContent: t('texts.yes-delete'),
      onCancel: () => undefined,
      onOk: ({ onSuccessCallback }) => {
        mutate(
          {
            url: PARAMETERS.FLEET_TYPE.DELETE,
            method: 'POST',
            json: {
              fleetTypeIds: [row?.original.fleetTypeId],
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
                        type: t('pages.parameters.fleet-type'),
                        name: row?.original.fleetTypeName,
                      }}
                    />
                  ),
                  autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
                });

                onSuccessCallback();
              } else {
                const { deletedFleetTypes } = (_response?.data || {}) as FleetTypeDeleteResponse;

                if (isEmpty(deletedFleetTypes)) {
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
                        type: t('pages.parameters.fleet-type'),
                        name: row?.original.fleetTypeName,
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
          placeholder: t('pages.parameters.search-fleet-type'),
        }}
        rightSection={[
          {
            type: 'download',
            ButtonProps: {
              searchText: queryParams.searchText || '',
              path: PARAMETERS.FLEET_TYPE.INDEX,
              filename: 'FleetType',
            },
          },
          {
            type: 'create',
            ButtonProps: { children: t('pages.parameters.add-fleet-type'), onClick: onCreateClick, disabled: !hasPermission },
          },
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
        actions={actions}
        orderHeaders={[
          t('pages.parameters.table-header-family-fleet-name-id'),
          t('pages.parameters.table-header-fleet-type-name-id'),
        ]}
        onOrder={onOrder}
      />

      {hasPermission && openModal && (
        <FleetTypeModal open={openModal} setOpen={setOpenModal} formState={formState} invalidate={refetch} />
      )}

      {!hasPermission && <RestrictedAccessModal open={openModal} setOpen={setOpenModal} />}
    </div>
  );
}

export default FleetTypeParameters;
