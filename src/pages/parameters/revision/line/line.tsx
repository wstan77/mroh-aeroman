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
import { getSortSParams } from 'utils';

import { CustomerParametersStyles } from '../../general/customer/customer-parameters-styles';

import { initialLineFormState, tableHeaders } from './line-data';
import LineModal from './line-modal';

import type { LineFormState } from './line-type';
import type { Row } from '@tanstack/react-table';
import type { ApiResponse, LineForParameters, LineForParametersGetParams, SortCriteria } from 'types';

const { table } = CustomerParametersStyles();

function LineParameters() {
  const [queryParams, setQueryParams] = useState<LineForParametersGetParams>({ ...PAGINATION.FIVE_PAGE_SIZE });
  const [modalOpen, setModalOpen] = useState(false);
  const [formState, setFormState] = useState<LineFormState>(initialLineFormState);

  const { revisionId } = useParams();

  const { t } = useTranslation();
  const { modal, isOpen } = useModal();
  const { modal: deleteErrorModal } = useModal();
  const { mutate } = useReactMutate();
  const { notification } = useNotification();
  const isAnyModalOpen = isOpen || modalOpen;

  useLockBackButton(isAnyModalOpen);

  const { response, isFetching, error, refetch } = useReactQuery<ApiResponse<LineForParameters>>({
    url: PARAMETERS.REVISIONS.BY_ID.LINE.LINES(revisionId || ''),
    searchParams: {
      ...queryParams,
      page: queryParams?.pageIndex,
      size: queryParams?.pageSize || PAGINATION.FIVE_PAGE_SIZE,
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
      sortDir: sortDirection,
    }));
  };

  const onCreateClick = () => {
    setFormState(initialLineFormState);

    requestAnimationFrame(() => {
      setModalOpen(true);
    });
  };

  const onEditClick = (row: Row<LineForParameters>) => {
    setFormState({
      isNew: false,
      selectedLine: row.original,
      values: {
        hangarName: row.original.hangarName,
        lineCode: row.original.lineCode,
        lineName: row.original.lineName,
        order: String(row.original.order),
        active: row.original.active ? 'Yes' : 'No',
        color: row.original.color ?? '',
      },
    });

    requestAnimationFrame(() => {
      setModalOpen(true);
    });
  };

  function handleOk({ onSuccessCallback }: { onSuccessCallback: () => void }) {
    onSuccessCallback();
  }

  const onDeleteClick = (row: Row<LineForParameters>) => {
    modal({
      logo: <LuFileX2 className="size-14 text-cardinal-700" />,
      title: t('texts.delete-modal-title'),
      content: <div className="pb-6 text-body-s-regular text-gray-600">{t('texts.delete-modal-content')}</div>,
      okButtonContent: t('texts.yes-delete'),
      onCancel: () => undefined,
      onOk: ({ onSuccessCallback }) => {
        mutate(
          {
            url: PARAMETERS.REVISIONS.BY_ID.LINE.LINES_BY_LINE_ID(revisionId || '', row?.original?.id),
            method: 'DELETE',
            json: {
              lineIds: [row?.original?.id],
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
                        type: t('pages.parameters.line.title'),
                        name: row?.original?.lineName,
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
                        type: t('pages.parameters.line.title'),
                        name: row?.original?.lineName,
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
          placeholder: t('pages.parameters.line.search'),
        }}
        rightSection={[
          {
            type: 'download',
            ButtonProps: {
              searchText: queryParams.searchText || '',
              path: PARAMETERS.REVISIONS.BY_ID.LINE.EXPORTS(revisionId || ''),
              filename: 'line',
            },
          },
          { type: 'create', ButtonProps: { children: t('pages.parameters.line.add'), onClick: onCreateClick } },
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
        orderHeaders={['opcoName', 'hangarName', 'lineCode', 'lineName', 'order', 'active']}
        onOrder={onOrder}
      />

      <LineModal
        open={modalOpen}
        setOpen={setModalOpen}
        invalidate={refetch}
        formState={formState}
        revisionId={revisionId || ''}
      />
    </div>
  );
}

export default LineParameters;
