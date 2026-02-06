import { useState } from 'react';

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

import { initialMaterialsFormState, materialsColumns } from './materials-data';
import MaterialsModal from './materials-modal';

import type { MaterialsFormState, MaterialsProps } from './materials-types';
import type { DatesRangeValue, DateValue } from '@mantine/dates';
import type { Row } from '@tanstack/react-table';
import type { RightSectionItem } from 'pages/parameters/components/search-section/search-section-types';
import type { ApiResponse, RevenueOptionsParameter, RevenueOptionsParameterGetParams, SortCriteria } from 'types';

function Materials(props: MaterialsProps) {
  const { revision } = props;

  const [searchParams, setSearchParams] = useState<RevenueOptionsParameterGetParams>({ ...PAGINATION.FIVE_PAGE_SIZE });
  const [openModal, setOpenModal] = useState(false);
  const [formState, setFormState] = useState<MaterialsFormState>(initialMaterialsFormState);
  const [selectedRows, setSelectedRows] = useState<RevenueOptionsParameter[]>([]);

  const { revisionId } = useParams();
  const { t } = useTranslation();
  const { modal, isOpen } = useModal();
  const { notification } = useNotification();
  const { mutate } = useReactMutate();

  const isAnyModalOpened = isOpen || openModal;

  useLockBackButton(isAnyModalOpened);

  const { response, isFetching, error, refetch } = useReactQuery<ApiResponse<RevenueOptionsParameter>>({
    url: REVISIONS.BY_ID.REVENUE_OPTIONS.PARAMETERS.BY_TYPE.INDEX({ revisionId: String(revisionId), type: 'material' }),
    searchParams,
    enabled: Boolean(revisionId),
    onSettled: () => {
      setSelectedRows([]);
    },
  });

  const onSearchChange = (value: string) => {
    setSearchParams((prev) => ({
      ...prev,
      searchText: value,
      pageIndex: 0,
    }));
  };

  const onCreateClick = () => {
    setOpenModal(true);

    if (revisionId) {
      setFormState({
        ...initialMaterialsFormState,
        revisionId,
      });
    }
  };

  const onEdit = (row: Row<RevenueOptionsParameter>) => {
    if (revisionId && row.original) {
      setFormState({
        isNew: false,
        selected: row.original,
        values: {
          lineId: row.original.lineName,
          workOrder: row.original.workOrder,
          customerId: row.original.customerCode,
          aircraftId: row.original.aircraftTailNumber,
          checkTypeId: row.original.checkTypeName,
          customerLine: row.original.customerLine,
          isAssociatedToEvent: row.original.isAssociatedToEvent,
          dateIn: [
            row.original.dateIn ? dayjs(row.original.dateIn).toDate() : null,
            row.original.dateOut ? dayjs(row.original.dateOut).toDate() : null,
          ],
          registrationDate: (row.original.registrationDate ? dayjs(row.original.registrationDate).toDate() : null) as Date,
          comment: row.original.comment,
          airframeValue: String(row.original.rubrics?.airframe?.value ?? ''),
          airframeBillableLaborHours: String(row.original.rubrics?.airframe?.billableLaborHours ?? ''),
          backshopValue: String(row.original.rubrics?.backshop?.value ?? ''),
          backshopBillableLaborHours: String(row.original.rubrics?.backshop?.billableLaborHours ?? ''),
          componentsValue: String(row.original.rubrics?.components?.value ?? ''),
          componentsBillableLaborHours: String(row.original.rubrics?.components?.billableLaborHours ?? ''),
        },
        revisionId,
      });
    }

    setOpenModal(true);
  };

  const onDelete = (rows?: RevenueOptionsParameter[]) => {
    const revenueIds = rows?.map((row) => row.id) || [];
    const count = revenueIds.length;

    modal({
      logo: <LuFileX2 className="size-14 text-cardinal-700" />,
      title: t('texts.delete-modal-title'),
      content: <div className="pb-6 text-body-s-regular text-gray-600">{t('texts.delete-modal-content')}</div>,
      okButtonContent: t('texts.yes-delete'),
      onCancel: () => undefined,
      onOk: ({ onSuccessCallback }) => {
        mutate(
          {
            url: REVISIONS.REVENUE_OPTIONS.PARAMETERS.BY_TYPE.DELETE('material'),
            method: 'PUT',
            json: {
              revenueIds,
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
                        type: t('pages.revenue-options.sub-menu.materials'),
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
                        type: t('pages.revenue-options.sub-menu.materials'),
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

  const onSingleDelete = (row: Row<RevenueOptionsParameter>) => {
    onDelete([row.original]);
  };

  const onDateChange = (value: DateValue | DatesRangeValue | Date[]) => {
    if (Array.isArray(value)) {
      return;
    }

    const searchDate = value ? dayjs(value).format(DATE.FULL_YEAR_MONTH_DASH) : undefined;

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

  const onSelectRow = (rows: Row<RevenueOptionsParameter>[]) => {
    setSelectedRows(rows.map((row) => row.original));
  };

  return (
    <div className="flex flex-col gap-4">
      <SearchSection
        setDate={onDateChange}
        setSearchValue={onSearchChange}
        SearchProps={{ placeholder: t('pages.revenue-options.tables.material.placeholders.search-material') }}
        DateProps={{ placeholder: t('placeholders.filter-by-date'), classNames: { input: 'border-0' } }}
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
              searchText: searchParams?.searchText || '',
              searchDate: searchParams?.searchDate || '',
              path: REVISIONS.BY_ID.REVENUE_OPTIONS.PARAMETERS.BY_TYPE.INDEX({
                revisionId: String(revisionId),
                type: 'material',
              }),
              filename: 'Materials',
            },
          },
          {
            type: 'create',
            ButtonProps: {
              children: t('pages.revenue-options.tables.material.toolbar.add-material'),
              onClick: onCreateClick,
            },
          },
        ]}
      />

      <Table
        columns={materialsColumns}
        data={response?.data?.items}
        pagination={response?.data?.pagination}
        onPaginationChange={setSearchParams}
        error={error}
        loading={isFetching}
        orderHeaders={['customerCode', 'checkTypeName', 'checkTypeAdditionalInfo', 'aircraftTailNumber', 'lineName']}
        initialState={{
          columnPinning: {
            left: ['customerCode', 'checkTypeName', 'checkTypeAdditionalInfo', 'aircraftTailNumber', 'lineName'],
          },
        }}
        onOrder={onOrder}
        actions={{ onEdit, onDelete: onSingleDelete }}
        onSelectRow={onSelectRow}
        resetRowListener={isFetching}
      />

      <MaterialsModal open={openModal} setOpen={setOpenModal} invalidate={refetch} formState={formState} revision={revision} />
    </div>
  );
}

export default Materials;
