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

import { CategoryParametersInitialFormState, tableHeaders } from './category-data';
import CategoryModal from './category-modal';

import type { CategoryParametersFormState } from './category-types';
import type { Row } from '@tanstack/react-table';
import type { ApiResponse, SortCriteria } from 'types';
import type { CategoryForParametersGetParams, CategoryParameters } from 'types/index';

function CategoryParametersPage() {
  const [queryParams, setQueryParams] = useState<CategoryForParametersGetParams>({ ...PAGINATION.FIVE_PAGE_SIZE });
  const [openModal, setOpenModal] = useState(false);
  const [formState, setFormState] = useState<CategoryParametersFormState>(CategoryParametersInitialFormState);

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

  const { response, isFetching, error, refetch } = useReactQuery<ApiResponse<CategoryParameters>>({
    url: PARAMETERS.CATEGORY.INDEX,
    searchParams: {
      ...queryParams,
      page: queryParams.pageIndex,
    },
  });

  const onCreateClick = () => {
    setFormState({
      ...CategoryParametersInitialFormState,
    });

    setOpenModal(true);
  };

  function handleOk({ onSuccessCallback }: { onSuccessCallback: () => void }) {
    onSuccessCallback();
  }

  const onDeleteClick = (row: Row<CategoryParameters>) => {
    modal({
      logo: <LuFileX2 className="size-14 text-cardinal-700" />,
      title: t('texts.delete-modal-title'),
      content: <div className="pb-6 text-body-s-regular text-gray-600">{t('texts.delete-modal-content')}</div>,
      okButtonContent: t('texts.yes-delete'),
      onCancel: () => undefined,
      onOk: ({ onSuccessCallback }) => {
        mutate(
          {
            url: PARAMETERS.CATEGORY.DELETE,
            method: 'PUT',
            json: {
              categoryIds: [row?.original?.categoryId],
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
                        type: t('pages.parameters.category'),
                        name: row?.original?.categoryName,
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
                        type: t('pages.parameters.category'),
                        name: row?.original?.categoryName,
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

  const onEditClick = (row: Row<CategoryParameters>) => {
    const { original } = row;

    setFormState({
      isNew: false,
      selectedCategory: original,
      values: {
        categoryName: original.categoryName,
        initialProbability: original.initialProbability,
        endProbability: original.endProbability,
      },
    });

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

  return (
    <div className="flex flex-col gap-4">
      <SearchSection
        setSearchValue={onSearchChange}
        SearchProps={{
          placeholder: t('pages.parameters.search-category'),
        }}
        rightSection={[
          {
            type: 'download',
            ButtonProps: {
              searchText: queryParams.searchText || '',
              path: PARAMETERS.CATEGORY.INDEX,
              filename: 'Category',
            },
          },
          { type: 'create', ButtonProps: { children: t('pages.parameters.add-category'), onClick: onCreateClick } },
        ]}
      />

      <Table
        columns={tableHeaders}
        data={response?.data?.items}
        pagination={response?.data?.pagination}
        onPaginationChange={setQueryParams}
        error={error}
        loading={isFetching}
        actions={{
          onEdit: onEditClick,
          onDelete: onDeleteClick,
        }}
        orderHeaders={[
          t('pages.parameters.table-header-category-name-id'),
          t('pages.parameters.table-header-initial probability-id'),
          t('pages.parameters.table-header-end probability-id'),
        ]}
        onOrder={onOrder}
      />

      {openModal && <CategoryModal open={openModal} setOpen={setOpenModal} formState={formState} invalidate={refetch} />}
    </div>
  );
}

export default CategoryParametersPage;
