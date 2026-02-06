import { useState } from 'react';

import { Trans, useTranslation } from 'react-i18next';
import { LuFileX2 } from 'react-icons/lu';
import { VscError } from 'react-icons/vsc';

import { Table } from 'components';
import { NOTIFICATION_CLOSE_TIME, PAGINATION } from 'constants/default';
import { PARAMETERS } from 'constants/endpoints';
import { useLockBackButton, useModal, useNotification, useReactMutate, useReactQuery } from 'hooks';
import { SearchSection } from 'pages/parameters/components';
import { getSortSParams, transformPatternBlobToImage } from 'utils';

import { initialCheckTypeParametersFormState, tableHeaders } from './check-type-parameters-data';
import CheckTypeParametersModal from './check-type-parameters-modal';

import type { CheckTypeFormState } from './check-type-parameters-types';
import type { Row } from '@tanstack/react-table';
import type { SelectPatternOption } from 'components';
import type { ApiResponse, SortCriteria } from 'types';
import type { CheckTypeForParameters, CheckTypeForParametersGetParams, Pattern } from 'types/api';

function CheckTypeParameters() {
  const [queryParams, setQueryParams] = useState<CheckTypeForParametersGetParams>({ ...PAGINATION.FIVE_PAGE_SIZE });

  const [patternOptions, setPatternOptions] = useState<SelectPatternOption<Pattern>[]>([]);

  const [open, setOpen] = useState(false);
  const [formState, setFormState] = useState<CheckTypeFormState>(initialCheckTypeParametersFormState);

  const { t } = useTranslation();
  const { modal, isOpen } = useModal();
  const { modal: deleteErrorModal } = useModal();
  const { notification } = useNotification();
  const { mutate } = useReactMutate();

  const isAnyModalOpened = isOpen || open;

  useLockBackButton(isAnyModalOpened);

  const onSearchChange = (value: string) => {
    setQueryParams((prev) => ({
      ...prev,
      searchText: value,
      pageIndex: 0,
    }));
  };

  const { response, isFetching, error, refetch } = useReactQuery<ApiResponse<CheckTypeForParameters>>({
    url: PARAMETERS.CHECK_TYPE.INDEX,
    searchParams: {
      ...queryParams,
      page: queryParams.pageIndex,
    },
  });

  useReactQuery<ApiResponse<Pattern>>({
    url: PARAMETERS.PATTERNS_CHECK_TYPES.INDEX,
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
    setOpen(true);

    setFormState({
      ...initialCheckTypeParametersFormState,
      patternOptions: patternOptions ?? [],
    });
  };

  const onEditClick = (checkType: Row<CheckTypeForParameters>) => {
    const checkTypeData = checkType.original;

    setFormState({
      isNew: false,
      selectedCheckType: checkTypeData,
      patternOptions: patternOptions ?? [],
      values: {
        checkTypeName: checkTypeData.checkTypeName,
        additionalInformation: checkTypeData.additionalInformation,
        patternId: checkTypeData.patternId,
      },
    });

    setOpen(true);
  };

  function handleOk({ onSuccessCallback }: { onSuccessCallback: () => void }) {
    onSuccessCallback();
  }

  const onDeleteClick = (row: Row<CheckTypeForParameters>) => {
    modal({
      logo: <LuFileX2 className="size-14 text-cardinal-700" />,
      title: t('texts.delete-modal-title'),
      content: <div className="pb-6 text-body-s-regular text-gray-600">{t('texts.delete-modal-content')}</div>,
      okButtonContent: t('texts.yes-delete'),
      onCancel: () => undefined,
      onOk: ({ onSuccessCallback }) => {
        mutate(
          {
            url: PARAMETERS.CHECK_TYPE.DELETE,
            method: 'POST',
            json: {
              checkTypeIds: [row?.original?.checkTypeId],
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
                        type: t('pages.parameters.check-type'),
                        name: row?.original?.checkTypeName,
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
                        type: t('pages.parameters.check-type'),
                        name: row?.original?.checkTypeName,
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
          placeholder: t('pages.parameters.search-check-type'),
        }}
        rightSection={[
          {
            type: 'download',
            ButtonProps: {
              searchText: queryParams.searchText || '',
              path: PARAMETERS.CHECK_TYPE.INDEX,
              filename: 'CheckType',
            },
          },
          { type: 'create', ButtonProps: { children: t('pages.parameters.add-check-type'), onClick: onCreateClick } },
        ]}
      />

      <Table
        columns={tableHeaders}
        data={response?.data?.items}
        pagination={response?.data?.pagination}
        onPaginationChange={setQueryParams}
        error={error}
        loading={isFetching}
        orderHeaders={[
          t('pages.parameters.table-header-check-type-name-id'),
          t('pages.parameters.table-header-check-type-additional-information-id'),
        ]}
        onOrder={onOrder}
        actions={{
          onEdit: onEditClick,
          onDelete: onDeleteClick,
        }}
      />

      {open && <CheckTypeParametersModal open={open} setOpen={setOpen} invalidate={refetch} formState={formState} />}
    </div>
  );
}

export default CheckTypeParameters;
