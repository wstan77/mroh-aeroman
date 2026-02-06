import { useMemo, useState } from 'react';

import dayjs from 'dayjs';
import { Trans, useTranslation } from 'react-i18next';
import { LuFileX2 } from 'react-icons/lu';
import { useParams } from 'react-router-dom';

import { Table } from 'components';
import { NOTIFICATION_CLOSE_TIME, PAGINATION } from 'constants/default';
import { REVISIONS } from 'constants/endpoints';
import { DATE } from 'constants/formats';
import { useLockBackButton, useModal, useNotification, useReactMutate, useReactQuery } from 'hooks';
import { SearchSection } from 'pages/parameters/components';
import { getSortSParams } from 'utils';

import { initialRateFormState, tableHeaders } from './rates-data';
import RatesModal from './rates-modal';

import type { RateFormState, RateProps } from './rates-types';
import type { DatesRangeValue, DateValue } from '@mantine/dates';
import type { Row } from '@tanstack/react-table';
import type { RightSectionItem } from 'pages/parameters/components/search-section/search-section-types';
import type { ApiResponse, Rate, RateGetParams, SortCriteria } from 'types';

function Rates(props: RateProps) {
  const { revision } = props;
  const [searchParams, setSearchParams] = useState<RateGetParams>({ ...PAGINATION.FIVE_PAGE_SIZE });
  const [selectedRows, setSelectedRows] = useState<Rate[]>([]);
  const [openModal, setOpenModal] = useState(false);
  const [formState, setFormState] = useState<RateFormState>(initialRateFormState);
  const orderHeaders = useMemo(() => ['level', 'year', 'customerCode', 'fleetType', 'checkType'], []);

  const { revisionId } = useParams();
  const { t } = useTranslation();
  const { modal, isOpen } = useModal();
  const { notification } = useNotification();
  const { mutate } = useReactMutate();

  const isAnyModalOpened = isOpen || openModal;

  useLockBackButton(isAnyModalOpened);

  const { response, isFetching, error, refetch } = useReactQuery<ApiResponse<Rate>>({
    url: REVISIONS.BY_ID.REVENUE_OPTIONS.RATES.INDEX(String(revisionId)),
    searchParams,
    enabled: Boolean(revisionId),
    onSettled: () => {
      setSelectedRows([]);
    },
  });

  const onSelectRow = (rows: Row<Rate>[]) => {
    setSelectedRows(rows.map((row) => row.original));
  };

  const onSearchChange = (value: string) => {
    setSearchParams((prev) => ({
      ...prev,
      searchText: value,
      pageIndex: 0,
    }));
  };

  const onDateChange = (value: DateValue | DatesRangeValue | Date[]) => {
    if (Array.isArray(value)) {
      return;
    }

    const searchDate = value ? dayjs(value).format(DATE.YEAR_FULL) : undefined;

    setSearchParams((prev) => ({
      ...prev,
      searchDate,
    }));
  };

  const onOrder = (input: SortCriteria) => {
    const { sortBy, sortDirection } = getSortSParams(input);

    setSearchParams((prev) => ({
      ...prev,
      sortBy,
      sortDirection,
    }));
  };

  const onDelete = (rows?: Rate[]) => {
    const rateIds = rows?.map((row) => row.id) || [];
    const count = rateIds.length;

    modal({
      logo: <LuFileX2 className="size-14 text-cardinal-700" />,
      title: t('texts.delete-modal-title'),
      content: <div className="pb-6 text-body-s-regular text-gray-600">{t('texts.delete-modal-content')}</div>,
      okButtonContent: t('texts.yes-delete'),
      onCancel: () => undefined,
      onOk: ({ onSuccessCallback }) => {
        mutate(
          {
            url: REVISIONS.BY_ID.REVENUE_OPTIONS.RATES.DELETE(String(revisionId)),
            method: 'PUT',
            json: {
              rateIds,
            },
          },
          {
            onSettled: (_response, error) => {
              if (error) {
                notification({
                  variant: 'error',
                  content: (
                    <Trans
                      i18nKey="texts.notifications.failed-to-delete"
                      values={{
                        type: t('pages.revenue-options.sub-menu.rates'),
                        name: count > 1 ? t('texts.registers', { count }) : t('texts.register'),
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
                        type: t('pages.revenue-options.sub-menu.rates'),
                        name: count > 1 ? t('texts.registers', { count }) : t('texts.register'),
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

  const onMultipleDelete = () => {
    onDelete(selectedRows);
  };

  const onSingleDelete = (row: Row<Rate>) => {
    onDelete([row.original]);
  };

  const onCreateClick = () => {
    setOpenModal(true);

    if (revisionId) {
      setFormState({
        ...initialRateFormState,
        revisionId,
      });
    }
  };

  const onEdit = (row: Row<Rate>) => {
    if (revisionId && row.original) {
      setFormState({
        isNew: false,
        selected: row.original,
        values: {
          airframeRate: String(row.original.airframeRate ?? ''),
          backshopRate: String(row.original.backshopRate ?? ''),
          componentsRate: String(row.original.componentsRate ?? ''),
          checkTypeId: String(row.original.checkTypeName || ''),
          customerId: String(row.original.customerCode || ''),
          fleetTypeId: String(row.original.fleetTypeName || ''),
          comments: row.original.comments || '',
          engineeringRate: String(row.original.engineeringRate ?? ''),
          interiorsRate: String(row.original.interiorsRate ?? ''),
          ndtRate: String(row.original.ndtRate ?? ''),
          opcoId: String(revision?.opCoId || ''),
          paintRate: String(row.original.paintRate ?? ''),
          level: String(row.original.level),
          year: dayjs(`${row.original.year}-01-01`).toDate(),
        },
        revisionId,
      });
    }

    setOpenModal(true);
  };

  return (
    <div className="flex flex-col gap-4">
      <SearchSection
        setDate={onDateChange}
        setSearchValue={onSearchChange}
        SearchProps={{
          placeholder: t('pages.revenue-options.tables.rates.placeholders.search-rates'),
        }}
        DateProps={{ placeholder: 'Filter by Year', classNames: { input: 'border-0' } }}
        dateInputType="year"
        rightSection={[
          selectedRows.length > 0
            ? {
                type: 'delete',
                ButtonProps: {
                  onClick: onMultipleDelete,
                },
              }
            : ({} as RightSectionItem),
          {
            type: 'download',
            ButtonProps: {
              searchDate: searchParams?.searchDate || '',
              searchText: searchParams?.searchText || '',
              path: REVISIONS.BY_ID.REVENUE_OPTIONS.RATES.INDEX(String(revisionId)),
              filename: 'Rates',
            },
          },
          {
            type: 'create',
            ButtonProps: {
              children: t('pages.revenue-options.tables.rates.buttons.add-rate'),
              onClick: onCreateClick,
            },
          },
        ]}
      />

      <Table
        columns={tableHeaders}
        data={response?.data?.items}
        pagination={response?.data?.pagination}
        onPaginationChange={setSearchParams}
        error={error}
        loading={isFetching}
        orderHeaders={orderHeaders}
        initialState={{ columnPinning: { left: orderHeaders } }}
        onOrder={onOrder}
        actions={{
          onEdit,
          onDelete: onSingleDelete,
        }}
        onSelectRow={onSelectRow}
        resetRowListener={isFetching}
      />

      <RatesModal
        formState={formState}
        open={openModal}
        setOpen={setOpenModal}
        invalidate={refetch}
        opcoId={revision?.opCoId || ''}
      />
    </div>
  );
}

export default Rates;
