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

import { customerParametersInitialFormState, tableHeaders } from './customer-parameters-data';
import CustomerParametersModal from './customer-parameters-modal';
import { CustomerParametersStyles } from './customer-parameters-styles';

import type { CustomerParametersFormState } from './customer-parameters-types';
import type { Row } from '@tanstack/react-table';
import type { ApiResponse, CustomerForParameters, CustomerForParametersGetParams, SortCriteria } from 'types';

const { table } = CustomerParametersStyles();

function CustomerParameters() {
  const [queryParams, setQueryParams] = useState<CustomerForParametersGetParams>({ ...PAGINATION.FIVE_PAGE_SIZE });
  const [openModal, setOpenModal] = useState(false);
  const [formState, setFormState] = useState<CustomerParametersFormState>(customerParametersInitialFormState);

  const { t } = useTranslation();
  const { modal, isOpen } = useModal();
  const { modal: deleteErrorModal } = useModal();
  const { notification } = useNotification();
  const { mutate } = useReactMutate();

  const isAnyModalOpened = isOpen || openModal;

  useLockBackButton(isAnyModalOpened);

  const { response, error, isFetching, refetch } = useReactQuery<ApiResponse<CustomerForParameters>>({
    url: PARAMETERS.CUSTOMERS.INDEX,
    searchParams: {
      ...queryParams,
      page: queryParams.pageIndex,
    },
  });

  const onCreateClick = () => {
    setFormState(customerParametersInitialFormState);
    setOpenModal(true);
  };

  const onEditClick = (row: Row<CustomerForParameters>) => {
    const { original } = row;

    setFormState({
      isNew: false,
      selectedCustomerParametersId: original.id,
      values: {
        name: original.name,
        code: original.code,
        colorHex: original.colorHex,
      },
    });

    setOpenModal(true);
  };

  function handleOk({ onSuccessCallback }: { onSuccessCallback: () => void }) {
    onSuccessCallback();
  }

  const onDeleteClick = (row: Row<CustomerForParameters>) => {
    modal({
      logo: <LuFileX2 className="size-14 text-cardinal-700" />,
      title: t('texts.delete-modal-title'),
      content: <div className="pb-6 text-body-s-regular text-gray-600">{t('texts.delete-modal-content')}</div>,
      okButtonContent: t('texts.yes-delete'),
      onCancel: () => undefined,
      onOk: ({ onSuccessCallback }) => {
        mutate(
          {
            url: PARAMETERS.CUSTOMERS.DELETE,
            method: 'POST',
            json: {
              customerIds: [row?.original?.id],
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
                        type: t('pages.parameters.customer'),
                        name: row?.original?.name,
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
                        type: t('pages.parameters.customer'),
                        name: row?.original?.name,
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

  return (
    <div className="flex flex-col gap-4">
      <SearchSection
        setSearchValue={onSearchChange}
        SearchProps={{
          placeholder: t('pages.parameters.search-customer'),
        }}
        rightSection={[
          {
            type: 'download',
            ButtonProps: {
              searchText: queryParams.searchText || '',
              path: PARAMETERS.CUSTOMERS.INDEX,
              filename: 'Customer',
            },
          },
          { type: 'create', ButtonProps: { children: t('pages.parameters.add-customer'), onClick: onCreateClick } },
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
        orderHeaders={[
          t('pages.parameters.table-header-customer-name-id'),
          t('pages.parameters.table-header-customer-code-id'),
        ]}
        onOrder={onOrder}
        actions={{
          onEdit: onEditClick,
          onDelete: onDeleteClick,
        }}
      />

      <CustomerParametersModal open={openModal} setOpen={setOpenModal} formState={formState} invalidate={refetch} />
    </div>
  );
}

export default CustomerParameters;
