import { useState } from 'react';

import { Trans, useTranslation } from 'react-i18next';
import { LuFileX2 } from 'react-icons/lu';
import { VscError } from 'react-icons/vsc';

import { Table } from 'components';
import { NOTIFICATION_CLOSE_TIME, PAGINATION } from 'constants/default';
import { PARAMETERS } from 'constants/endpoints';
import { useLockBackButton, useModal, useNotification, useReactMutate, useReactQuery } from 'hooks';
import { SearchSection } from 'pages/parameters/components';
import getSortSParams from 'utils/queryParams';

import { typeOfRevisionColumns, typeOfRevisionParametersInitialFormState } from './type-of-revision-data';
import TypeOfRevisionModal from './type-of-revision-modal';

import type { TypeOfRevisionParametersFormState, TypeOfRevisionQueryParams } from './type-of-revision-types';
import type { Row } from '@tanstack/react-table';
import type { ApiResponse, SortCriteria, TypeOfRevision as TypeOfRevisionType } from 'types';

function TypeOfRevisionParameters() {
  const [queryParams, setQueryParams] = useState<TypeOfRevisionQueryParams>({ ...PAGINATION.FIVE_PAGE_SIZE });
  const [openModal, setOpenModal] = useState(false);
  const [formState, setFormState] = useState<TypeOfRevisionParametersFormState>(typeOfRevisionParametersInitialFormState);

  const { response, isFetching, error, refetch } = useReactQuery<ApiResponse<TypeOfRevisionType>>({
    url: PARAMETERS.TYPE_OF_REVISION.INDEX,
    searchParams: {
      ...queryParams,
      page: queryParams.pageIndex,
    },
  });

  const { t } = useTranslation();
  const { modal, isOpen } = useModal();
  const { modal: deleteErrorModal } = useModal();
  const { notification } = useNotification();
  const { mutate } = useReactMutate();

  const isAnyModalOpened = isOpen || openModal;

  useLockBackButton(isAnyModalOpened);

  const onSearchChange = (value: string) => {
    setQueryParams((prev) => ({
      ...prev,
      searchText: value,
      pageIndex: 0,
    }));
  };

  const onCreateClick = () => {
    setOpenModal(true);
    setFormState(typeOfRevisionParametersInitialFormState);
  };

  const onEditClick = (typeOfRevision: Row<TypeOfRevisionType>) => {
    setFormState({
      isNew: false,
      selectedTypeOfRevisionId: typeOfRevision.original.id,
      values: {
        revisionName: typeOfRevision.original.revisionName,
        description: typeOfRevision.original.description,
      },
    });

    setOpenModal(true);
  };

  function handleOk({ onSuccessCallback }: { onSuccessCallback: () => void }) {
    onSuccessCallback();
  }

  const onDeleteClick = (row: Row<TypeOfRevisionType>) => {
    modal({
      logo: <LuFileX2 className="size-14 text-cardinal-700" />,
      title: t('texts.delete-modal-title'),
      content: <div className="pb-6 text-body-s-regular text-gray-600">{t('texts.delete-modal-content')}</div>,
      okButtonContent: t('texts.yes-delete'),
      onCancel: () => undefined,
      onOk: ({ onSuccessCallback }) => {
        mutate(
          {
            url: PARAMETERS.TYPE_OF_REVISION.DELETE,
            method: 'POST',
            json: {
              typeOfRevisionIds: [row.original.id],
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
                        type: t('pages.parameters.typeOfRevision'),
                        name: row?.original.revisionName,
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
                        type: t('pages.parameters.typeOfRevision'),
                        name: row?.original.revisionName,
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
          placeholder: t('pages.parameters.type-of-revision.search-placeholder'),
        }}
        rightSection={[
          {
            type: 'download',
            ButtonProps: {
              searchText: queryParams.searchText || '',
              path: PARAMETERS.TYPE_OF_REVISION.INDEX,
              filename: 'TypeOfRevision',
            },
          },
          {
            type: 'create',
            ButtonProps: { children: t('pages.parameters.type-of-revision.add-type-of-revision'), onClick: onCreateClick },
          },
        ]}
      />

      <Table
        columns={typeOfRevisionColumns}
        data={response?.data?.items}
        pagination={response?.data?.pagination}
        onPaginationChange={setQueryParams}
        error={error}
        loading={isFetching}
        actions={{
          onEdit: onEditClick,
          onDelete: onDeleteClick,
        }}
        orderHeaders={[t('pages.parameters.table-header-type-of-revision-name-id')]}
        onOrder={onOrder}
      />

      {openModal && <TypeOfRevisionModal open={openModal} setOpen={setOpenModal} formState={formState} invalidate={refetch} />}
    </div>
  );
}

export default TypeOfRevisionParameters;
