import dayjs from 'dayjs';
import { t } from 'i18next';

import UploadBatchCell from 'components/upload-batch/upload-batch-cell';
import FORMATS from 'constants/formats';

import type { AircraftBatchFileError, AircraftBatchSchema, AircraftFormState } from './aircraft-types';
import type { ColumnDef } from '@tanstack/react-table';
import type { SelectOption } from 'components';
import type { Aircraft, CustomerForFleetType } from 'types';
import type { ParseExcelFileRow } from 'utils';

export const aircraftColumns: ColumnDef<Aircraft>[] = [
  {
    id: 'tailNumber',
    header: t('pages.parameters.aircraft.table.headers.tail-number'),
    accessorFn: (row) => row.tailNumber,
    size: 180,
  },
  {
    id: 'shipNumber',
    header: t('pages.parameters.aircraft.table.headers.ship-number'),
    accessorFn: (row) => row.shipNumber,
    size: 180,
  },
  {
    id: 'fleetTypeName',
    header: t('pages.parameters.aircraft.table.headers.fleet-type-name'),
    accessorFn: (row) => row.fleetTypeName,
    size: 180,
  },
  {
    id: 'manufacturerDate',
    header: t('pages.parameters.aircraft.table.headers.aircraft-manufacturer-date'),
    accessorFn: (row) => row.manufacturerDate,
    cell: ({ row }) => dayjs(row.original.manufacturerDate).format(FORMATS.DATE.DAY_MONTH_YEAR_DIGIT_DASH),
    size: 250,
  },
];

export const emptyFleetTypeOption: SelectOption<CustomerForFleetType> = {
  name: '',
  value: '',
  data: undefined,
};

export const initialAircraftFormState: AircraftFormState = {
  isNew: true,
  selectedAircraft: {} as Aircraft,
  values: {
    fleetTypeId: '',
    tailNumber: '',
    shipNumber: '',
    manufacturerDate: null,
  },
};

export const uploadErrorsColumns: ColumnDef<ParseExcelFileRow<AircraftBatchSchema & AircraftBatchFileError>>[] = [
  {
    id: 'rowNumber',
    header: t('components.upload-batch.table.headers.row'),
    accessorFn: (row) => row.rowNum,
    size: 64,
  },
  {
    id: 'Tail Number',
    header: t('pages.parameters.aircraft.table.headers.tail-number'),
    accessorFn: (row) => row['Tail Number'],
    cell: UploadBatchCell,
    size: 160,
  },
  {
    id: 'Ship Number',
    header: t('pages.parameters.aircraft.table.headers.ship-number'),
    accessorFn: (row) => row['Ship Number'],
    cell: UploadBatchCell,
    size: 160,
  },
  {
    id: 'Fleet Type Name',
    header: t('pages.parameters.aircraft.table.headers.fleet-type-name'),
    accessorFn: (row) => row['Fleet Type Name'],
    cell: UploadBatchCell,
    size: 160,
  },
  {
    id: 'Aircraft Manufacturer Date',
    header: t('pages.parameters.aircraft.table.headers.aircraft-manufacturer-date'),
    accessorFn: (row) => row['Aircraft Manufacturer Date'],
    cell: UploadBatchCell,
    size: 208,
  },
];
