import dayjs from 'dayjs';
import { t } from 'i18next';

import FORMATS from 'constants/formats';

import type { HeatMapFormState } from './heat-map-types';
import type { ColumnDef } from '@tanstack/react-table';
import type { HeatMap } from 'types';

export const heatMapColumns: ColumnDef<HeatMap>[] = [
  {
    id: t('pages.parameters.table-header-heat-map-month-year-id'),
    header: t('pages.parameters.table-header-heat-map-month-year-name'),
    accessorFn: (row) => dayjs(row.monthYear).format(FORMATS.DATE.MONTH_YEAR_TWO_DIGIT_DASH),
  },
  {
    id: t('pages.parameters.table-header-heat-map-maximum-capacity-id'),
    header: t('pages.parameters.table-header-heat-map-maximum-capacity-name'),
    accessorFn: (row) => row.maximumCapacity,
  },
  {
    id: t('pages.parameters.table-header-heat-map-company-id'),
    header: t('pages.parameters.table-header-heat-map-company-name'),
    accessorFn: (row) => row.opCoName,
  },
];

export const initialHeatMapFormState: HeatMapFormState = {
  isNew: true,
  selectedHeatMap: undefined,
  values: {
    maximumCapacity: undefined,
    monthYear: undefined,
  },
};
