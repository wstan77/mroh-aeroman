import { useState } from 'react';

import { Trans, useTranslation } from 'react-i18next';
import { LuFileX2 } from 'react-icons/lu';
import { VscError } from 'react-icons/vsc';
import { useParams } from 'react-router-dom';

import { Table } from 'components';
import DEFAULT, { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import ENDPOINTS from 'constants/endpoints';
import { useLockBackButton, useModal, useNotification, useReactMutate, useReactQuery } from 'hooks';
import { SearchSection } from 'pages/parameters/components';
import { getSortSParams } from 'utils';

import { initialHangarFormState, tableHeaders } from './hangar-data';
import HangarParametersModal from './hangar-modal';

import type { HangarDeleteResponse, HangarFormState } from './hangar-types';
import type { Row } from '@tanstack/react-table';
import type { ApiResponse, SortCriteria } from 'types';
import type { Hangar, HangarGetParams } from 'types/api';

function HangarParameters() {
  const [queryParams, setQueryParams] = useState<HangarGetParams>({ ...DEFAULT.PAGINATION.FIVE_PAGE_SIZE });

  const [open, setOpen] = useState(false);
  const [formState, setFormState] = useState<HangarFormState>(initialHangarFormState);
  const { t } = useTranslation();

  const { mutate } = useReactMutate<HangarDeleteResponse>();
  const { modal, isOpen } = useModal();
  const { modal: deleteErrorModal } = useModal();
  const { notification } = useNotification();
  const isAnyModalOpen = isOpen || open;

  useLockBackButton(isAnyModalOpen);

  const { revisionId } = useParams();

  const { response, isFetching, error, refetch } = useReactQuery<ApiResponse<Hangar>>({
    url: ENDPOINTS.PARAMETERS.REVISIONS.BY_ID.HANGAR.INDEX(revisionId || ''),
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

  const onOrder = (input: SortCriteria) => {
    const { sortBy, sortDirection } = getSortSParams(input);

    setQueryParams((prev) => ({
      ...prev,
      sortBy,
      sortDirection,
    }));
  };

  const onCreateClick = () => {
    setOpen(true);

    setFormState(initialHangarFormState);
  };

  const onEditClick = (hangar: Row<Hangar>) => {
    const hangarData = hangar.original;

    setFormState({
      isNew: false,
      selectedHangar: hangarData,
      values: {
        hangarCode: hangarData.hangarCode,
        hangarName: hangarData.hangarName,
        order: String(hangarData.order),
        active: hangarData.active ? 'Yes' : 'No',
        overflow: hangarData.overflow ? 'Yes' : 'No',
        color: hangarData.color,
        familyFleetIds: hangarData.familyFleets.map((item) => ({
          name: item.name,
          value: item.id,
        })),
      },
    });

    setOpen(true);
  };

  function handleOk({ onSuccessCallback }: { onSuccessCallback: () => void }) {
    onSuccessCallback();
  }

  const onDeleteClick = (row: Row<Hangar>) => {
    modal({
      logo: <LuFileX2 className="size-14 text-cardinal-700" />,
      title: t('texts.delete-modal-title'),
      content: <div className="pb-6 text-body-s-regular text-gray-600">{t('texts.delete-modal-content')}</div>,
      okButtonContent: t('texts.yes-delete'),
      onCancel: () => undefined,
      onOk: ({ onSuccessCallback }) => {
        mutate(
          {
            url: ENDPOINTS.PARAMETERS.REVISIONS.BY_ID.HANGAR.DELETE(revisionId || '', row.original.id),
            method: 'DELETE',
            json: {
              hangarIds: [row?.original?.id],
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
                if (error?.data?.message.includes('has associated lines')) {
                  deleteErrorModal({
                    variant: 'info',
                    logo: <VscError className="size-16 text-cardinal-700" />,
                    title: t('texts.notifications.prevent-deletion-failed-to-delete-title'),
                    subTitle: (
                      <Trans
                        i18nKey="texts.notifications.prevent-deletion-failed-to-delete-description"
                        values={{ parameter: row.original.hangarName, module: 'Line' }}
                      />
                    ),
                    onOk: handleOk,
                    okButtonContent: 'Cancel',
                  });

                  onSuccessCallback();

                  return;
                }

                notification({
                  variant: 'error',
                  content: (
                    <Trans
                      i18nKey="texts.notifications.failed-to-delete"
                      values={{
                        type: t('pages.parameters.hangar'),
                        name: row?.original?.hangarName,
                      }}
                    />
                  ),
                  autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
                });

                onSuccessCallback();
              } else {
                const { message } = (_response?.data || {}) as HangarDeleteResponse;

                if (message.includes('deleted successfully')) {
                  notification({
                    variant: 'success',
                    content: (
                      <Trans
                        i18nKey="texts.notifications.deleted-successfully"
                        values={{
                          type: t('pages.parameters.hangar'),
                          name: row?.original?.hangarName,
                        }}
                      />
                    ),
                    autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
                  });

                  refetch();
                  onSuccessCallback();
                }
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
          placeholder: t('pages.parameters.search-hangar-placeholder'),
        }}
        rightSection={[
          {
            type: 'download',
            ButtonProps: {
              searchText: queryParams.searchText || '',
              path: ENDPOINTS.PARAMETERS.REVISIONS.BY_ID.HANGAR.INDEX(revisionId || ''),
              filename: 'hangars',
            },
          },
          { type: 'create', ButtonProps: { children: t('pages.parameters.add-hangar'), onClick: onCreateClick } },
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
        orderHeaders={['opcoName', 'hangarCode', 'hangarName', 'order', 'active']}
        onOrder={onOrder}
      />

      <HangarParametersModal
        open={open}
        setOpen={setOpen}
        invalidate={refetch}
        formState={formState}
        revisionId={revisionId || ''}
      />
    </div>
  );
}

export default HangarParameters;
