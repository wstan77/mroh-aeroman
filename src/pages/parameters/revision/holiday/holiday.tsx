import { useState } from 'react';

import dayjs from 'dayjs';
import { Trans, useTranslation } from 'react-i18next';
import { LuFileX2 } from 'react-icons/lu';
import { VscError } from 'react-icons/vsc';
import { useParams } from 'react-router-dom';

import { Table } from 'components';
import DEFAULT, { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { REVISIONS } from 'constants/endpoints';
import { DATE } from 'constants/formats';
import { useLockBackButton, useModal, useNotification, useReactMutate, useReactQuery } from 'hooks';
import { SearchSection } from 'pages/parameters/components';
import { getSortSParams } from 'utils';

import { holidayColumns, holidayInitialFormstate } from './holiday-data';
import HolidayModal from './holiday-modal';
import { HolidayStyles } from './holiday-styles';

import type { HolidayFormState, HolidayQueryParams } from './holiday-types';
import type { DatesRangeValue, DateValue } from '@mantine/dates';
import type { Row } from '@tanstack/react-table';
import type { ApiResponse, SortCriteria, Holiday as THoliday } from 'types';

function Holiday() {
  const [queryParams, setQueryParams] = useState<HolidayQueryParams>({ ...DEFAULT.PAGINATION.FIVE_PAGE_SIZE });
  const [openModal, setOpenModal] = useState(false);
  const [formState, setFormState] = useState<HolidayFormState>(holidayInitialFormstate);
  const [errorOnDeleteModal, setErrorOnDeleteModal] = useState<boolean>(false);

  const { revisionId } = useParams();
  const { modal: deleteErrorModal } = useModal();

  const { modalErrorBody, errorIcon, errorTitle, errorSubtitle, errorContent } = HolidayStyles();

  const { t } = useTranslation();
  const { modal, isOpen } = useModal();
  const { mutate } = useReactMutate();
  const { notification } = useNotification();

  const isAnyModalOpen = isOpen || openModal;

  useLockBackButton(isAnyModalOpen);

  const { response, isFetching, error, refetch } = useReactQuery<ApiResponse<THoliday>>({
    url: REVISIONS.BY_ID.HOlIDAY(revisionId ?? ''),
    searchParams: {
      ...queryParams,
      searchText: queryParams.searchText,
      page: queryParams.pageIndex,
    },
    enabled: Boolean(revisionId),
  });

  const onSearchChange = (value: string) => {
    setQueryParams((prev) => ({
      ...prev,
      searchText: value,
      pageIndex: 0,
    }));
  };

  const onDateChange = (value: DateValue | DatesRangeValue | Date[]) => {
    if (Array.isArray(value)) {
      return;
    }

    const searchDate = value ? dayjs(value).format(DATE.YEAR_MONTH_DAY_DASH) : undefined;

    setQueryParams((prev) => ({
      ...prev,
      searchDate,
    }));
  };

  const onCreateClick = () => {
    setOpenModal(true);
    setFormState(holidayInitialFormstate);
  };

  const onEditClick = (row: Row<THoliday>) => {
    const { original } = row;
    const date = dayjs(original.date).toDate();

    setFormState({
      isNew: false,
      selectedHoliday: original,
      values: {
        active: original.active ? t('texts.yes') : t('texts.no'),
        customerId: original.revisionId,
        holidayName: original.holidayName,
        dailyWorkAllocation: original.dailyWorkAllocation,
        date,
      },
    });

    requestAnimationFrame(() => {
      setOpenModal(true);
    });
  };

  const ErrorContentModal = (
    <div className={modalErrorBody()}>
      {error ? <VscError className={errorIcon()} /> : <LuFileX2 className={errorIcon()} />}

      <div className={errorContent()}>
        <p className={errorTitle()}>
          {`${error ? t('pages.parameters.unable-to-delete') : t('pages.parameters.delete-modal-title')}`}
        </p>

        <p className={errorSubtitle()}>
          <p className={errorSubtitle()}>{`${error || t('pages.parameters.delete-modal-error')}`}</p>
        </p>
      </div>
    </div>
  );

  function handleOk({ onSuccessCallback }: { onSuccessCallback: () => void }) {
    onSuccessCallback();
  }

  const onDeleteClick = (Row: Row<THoliday>) => {
    modal({
      variant: 'info',
      content: ErrorContentModal,
      okButtonContent: errorOnDeleteModal ? t('pages.parameters.retry') : t('pages.parameters.yes-delete-it'),
      onOk: ({ onSuccessCallback }) => {
        mutate(
          {
            url: REVISIONS.HOLIDAY.DELETE,
            method: 'PUT',
            json: {
              holidayIds: [Row.original.holidayId],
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
                      type: t('pages.parameters.holiday.holiday'),
                      name: Row.original.holidayName,
                    }}
                  />
                ),
                autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
              });

              setErrorOnDeleteModal(false);
              refetch();
              onSuccessCallback();
            },
            onError: (error) => {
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

              setErrorOnDeleteModal(true);

              notification({
                variant: 'error',
                content: error.data?.message,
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
        setDate={onDateChange}
        dateInputType="day"
        SearchProps={{
          placeholder: t('pages.parameters.holiday.search-placeholder'),
        }}
        rightSection={[
          {
            type: 'download',
            ButtonProps: {
              searchText: queryParams.searchText ?? '',
              searchDate: queryParams.searchDate ?? '',
              path: REVISIONS.BY_ID.HOlIDAY(revisionId ?? ''),
              filename: 'Holidays',
            },
          },
          { type: 'create', ButtonProps: { children: t('pages.parameters.holiday.add-holidays'), onClick: onCreateClick } },
        ]}
      />

      <Table
        data={response?.data?.items}
        columns={holidayColumns}
        loading={isFetching}
        error={error}
        pagination={response?.data?.pagination}
        onPaginationChange={setQueryParams}
        orderHeaders={['customerName', 'holidayName', 'date', 'active', 'dailyWorkAllocation']}
        onOrder={onOrder}
        actions={{
          onEdit: onEditClick,
          onDelete: onDeleteClick,
        }}
      />

      <HolidayModal
        open={openModal}
        setOpen={setOpenModal}
        invalidate={refetch}
        formState={formState}
        setFormState={setFormState}
      />
    </div>
  );
}

export default Holiday;
