import { useState } from 'react';

import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { Table } from 'components';
import { DATE } from 'constants/formats';
import { useLockBackButton, useReactQuery } from 'hooks';
import { SearchSection } from 'pages/parameters/components';
import { getSortSParams } from 'utils';

import { DEFAULT, ENDPOINTS } from '../../../../constants';

import { heatMapColumns, initialHeatMapFormState } from './heat-map-data';
import HeatMapDeleteModal from './heat-map-delete-modal';
import HeatMapModal from './heat-map-modal';

import type { HeatMapFormState, HeatMapQueryParams } from './heat-map-types';
import type { DatesRangeValue, DateValue } from '@mantine/dates';
import type { Row } from '@tanstack/react-table';
import type { ApiResponse, HeatMap as HeatMapType, SortCriteria } from 'types';

function HeatMap() {
  const [queryParams, setQueryParams] = useState<HeatMapQueryParams>({ ...DEFAULT.PAGINATION.FIVE_PAGE_SIZE });
  const [open, setOpen] = useState(false);
  const [formState, setFormState] = useState<HeatMapFormState>(initialHeatMapFormState);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [idToDelete, setIdToDelete] = useState('');
  const { t } = useTranslation();

  const isAnyModalOpened = open || openDeleteModal;

  useLockBackButton(isAnyModalOpened);

  const { revisionId } = useParams();

  const { response, isFetching, error, refetch } = useReactQuery<ApiResponse<HeatMapType>>({
    url: ENDPOINTS.PARAMETERS.HEAT_MAP.INDEX(revisionId || ''),
    searchParams: {
      ...queryParams,
      page: queryParams.pageIndex,
    },
    enabled: Boolean(revisionId),
  });

  const onSearchChange = (newDate: DateValue | DatesRangeValue | Date[]) => {
    const date = newDate as DateValue;
    const formattedDate = newDate ? dayjs(date).format(DATE.FULL_YEAR_MONTH_DASH) : undefined;

    setQueryParams((prev) => ({
      ...prev,
      searchText: formattedDate,
      pageIndex: 0,
    }));
  };

  const onCreateClick = () => {
    setOpen(true);
    setFormState(initialHeatMapFormState);
  };
  const onEditClick = (heatMap: Row<HeatMapType>) => {
    const { monthYear, maximumCapacity } = heatMap.original;
    // reset hours
    const monthYearDate = new Date(`${monthYear} 00:00:00`);

    setFormState({
      isNew: false,
      selectedHeatMap: heatMap.original,
      values: {
        monthYear: monthYearDate,
        maximumCapacity,
      },
    });

    setOpen(true);
  };
  const onDeleteClick = (row: Row<HeatMapType>) => {
    const { id } = row.original;

    setIdToDelete(id);
    setOpenDeleteModal(true);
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
        setDate={onSearchChange}
        DateProps={{
          placeholder: t('pages.parameters.search-heat-map-placeholder'),
        }}
        rightSection={[
          {
            type: 'download',
            ButtonProps: {
              searchText: queryParams.searchText || '',
              path: ENDPOINTS.PARAMETERS.HEAT_MAP.INDEX(revisionId || ''),
              filename: 'heatmap',
            },
          },
          {
            type: 'create',
            ButtonProps: { children: t('pages.parameters.add-heat-map'), onClick: onCreateClick },
          },
        ]}
      />

      <Table
        columns={heatMapColumns}
        data={response?.data?.items}
        pagination={response?.data?.pagination}
        onPaginationChange={setQueryParams}
        error={error}
        loading={isFetching}
        orderHeaders={[
          t('pages.parameters.table-header-heat-map-month-year-id'),
          t('pages.parameters.table-header-heat-map-maximum-capacity-id'),
        ]}
        onOrder={onOrder}
        actions={{
          onEdit: onEditClick,
          onDelete: onDeleteClick,
        }}
      />

      {open && <HeatMapModal open={open} setOpen={setOpen} invalidate={refetch} formState={formState} />}

      <HeatMapDeleteModal open={openDeleteModal} setOpen={setOpenDeleteModal} invalidate={refetch} heatMapIds={[idToDelete]} />
    </div>
  );
}

export default HeatMap;
