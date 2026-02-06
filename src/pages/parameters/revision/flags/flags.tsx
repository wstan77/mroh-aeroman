import { useState } from 'react';

import { Image } from '@mantine/core';
import { Trans, useTranslation } from 'react-i18next';
import { LuFileX2 } from 'react-icons/lu';
import { VscError } from 'react-icons/vsc';
import { useParams } from 'react-router-dom';

import { Table } from 'components';
import { NOTIFICATION_CLOSE_TIME, PAGINATION } from 'constants/default';
import { REVISIONS } from 'constants/endpoints';
import { useLockBackButton, useModal, useNotification, useReactMutate, useReactQuery } from 'hooks';
import { SearchSection } from 'pages/parameters/components';
import { getSortSParams } from 'utils';

import { flagsColumns, initialFlagForm } from './flags-data';
import FlagsModal from './flags-modal';

import type { FlagsFormState, FlagsQueryParams } from './flags-types';
import type { Row } from '@tanstack/react-table';
import type { SelectOption } from 'components';
import type { ApiResponse, Flag, Icon, SortCriteria } from 'types';

function Flags() {
  const [queryParams, setQueryParams] = useState<FlagsQueryParams>({ ...PAGINATION.FIVE_PAGE_SIZE });
  const [openModal, setOpenModal] = useState(false);
  const [formState, setFormState] = useState<FlagsFormState>(initialFlagForm);
  const [iconOptions, setIconOptions] = useState<SelectOption<Icon>[]>([]);

  const { revisionId } = useParams();

  const { t } = useTranslation();
  const { modal, isOpen } = useModal();
  const { mutate } = useReactMutate();
  const { notification } = useNotification();
  const isAnyModalOpened = openModal || isOpen;

  useLockBackButton(isAnyModalOpened);

  const {
    response,
    isFetching,
    error,
    refetch: flagRefetch,
  } = useReactQuery<ApiResponse<Flag>>({
    url: REVISIONS.BY_ID.FLAGS.DATA(revisionId ?? ''),
    searchParams: {
      ...queryParams,
      searchText: queryParams.searchText,
      page: queryParams.pageIndex,
    },
    enabled: Boolean(revisionId),
  });

  const { isFetching: areIconsLoading, refetch: iconsrefetch } = useReactQuery<Icon[]>({
    url: REVISIONS.BY_ID.ICONS.FLAG_ICONS.DATA(revisionId ?? ''),
    enabled: Boolean(revisionId),
    onSuccess: ({ data }) => {
      if (data) {
        const iconOptions: SelectOption<Icon>[] = data.map((icon) => ({
          name: icon.iconName,
          value: icon.iconName,
          data: icon,
          meta: {
            optionStartAdornment: <Image className="size-10 object-cover" src={icon.iconUrl} alt={icon.iconName} />,
          },
        }));

        setIconOptions(iconOptions);

        return;
      }

      setIconOptions([]);
    },
    onError: () => {
      setIconOptions([]);
    },
  });

  const refetch = () => {
    flagRefetch();
    iconsrefetch();
  };

  const onSearchChange = (value: string) => {
    setQueryParams((prev) => ({
      ...prev,
      searchText: value,
      pageIndex: 0,
    }));
  };

  const onCreateClick = () => {
    setOpenModal(true);
    setFormState(initialFlagForm);
  };

  const onEditClick = (row: Row<Flag>) => {
    const { original } = row;

    setFormState({
      isNew: false,
      selectedFlag: original,
      values: {
        flagOrder: String(original.flagOrder),
        flagName: original.flagName,
        description: original.description,
        flagStatus: original.flagStatus,
        icon: original.icon.iconName,
      },
    });

    setOpenModal(true);
  };

  function handleOk({ onSuccessCallback }: { onSuccessCallback: () => void }) {
    onSuccessCallback();
  }

  const onDeleteClick = (Row: Row<Flag>) => {
    modal({
      variant: 'info',
      title: (
        <div className="flex flex-col items-center gap-2">
          <LuFileX2 className="size-14 text-cardinal-700" />

          <span className="text-base text-center font-medium">{t('pages.parameters.flags-parameter.modal.delete-title')}</span>
        </div>
      ),
      content: (
        <span className="text-gray-600">
          <p>{t('pages.parameters.flags-parameter.modal.delete-subtitle')}</p>
        </span>
      ),
      okButtonContent: t('pages.parameters.delete'),
      onOk: ({ onSuccessCallback }) => {
        mutate(
          {
            url: REVISIONS.BY_ID.FLAGS.DATA(revisionId ?? ''),
            method: 'DELETE',
            json: {
              id: Row.original.id,
            },
          },
          {
            onSuccess: () => {
              notification({
                variant: 'success',
                content: (
                  <Trans
                    i18nKey="texts.notifications.deleted-successfully"
                    values={{
                      type: 'Flags',
                      name: Row.original.flagName,
                    }}
                  />
                ),
                autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
              });

              refetch();
              onSuccessCallback();
            },
            onError: (err) => {
              const data = err?.data;
              const message = Array.isArray(data?.message) ? data?.message.join(' ') : (data?.message ?? '');

              if (/associated with/i.test(message ?? '')) {
                modal({
                  variant: 'info',
                  logo: <VscError className="size-16 text-cardinal-700" />,
                  title: t('texts.notifications.prevent-deletion-failed-to-delete-title'),
                  subTitle: message,
                  onOk: handleOk,
                  okButtonContent: 'Cancel',
                });

                return;
              }

              notification({
                variant: 'error',
                content: (
                  <Trans
                    i18nKey="texts.notifications.failed-to-delete"
                    values={{
                      type: 'Flags',
                      name: Row.original.flagName,
                    }}
                  />
                ),
                autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
              });
            },
          },
        );
      },
      onCancel: () => {},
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
          placeholder: t('pages.parameters.flags-parameter.search'),
        }}
        rightSection={[
          {
            type: 'download',
            ButtonProps: {
              searchText: queryParams.searchText ?? '',
              path: REVISIONS.BY_ID.FLAGS.DATA(revisionId ?? ''),
              filename: 'Flags',
            },
          },
          { type: 'create', ButtonProps: { children: t('pages.parameters.flags-parameter.add'), onClick: onCreateClick } },
        ]}
      />

      <Table
        data={response?.data?.items}
        columns={flagsColumns}
        loading={isFetching}
        error={error}
        pagination={response?.data?.pagination}
        onPaginationChange={setQueryParams}
        orderHeaders={['flagOrder', 'flagName', 'flagStatus']}
        onOrder={onOrder}
        actions={{
          onEdit: onEditClick,
          onDelete: onDeleteClick,
        }}
      />

      {openModal ? (
        <FlagsModal
          open={openModal}
          setOpen={setOpenModal}
          invalidate={refetch}
          formState={formState}
          areIconsLoading={areIconsLoading}
          iconOptions={iconOptions}
        />
      ) : undefined}
    </div>
  );
}

export default Flags;
