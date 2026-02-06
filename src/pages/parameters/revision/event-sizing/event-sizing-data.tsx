import { t } from 'i18next';

import UploadBatchCell from 'components/upload-batch/upload-batch-cell';

import type { EventSizingBatchSchema, EventSizingFileError, EventSizingFormState } from './event-sizing-type';
import type { ColumnDef } from '@tanstack/react-table';
import type { EventSizingParameters } from 'types';
import type { ParseExcelFileRow } from 'utils';

export const tableHeaders: ColumnDef<EventSizingParameters>[] = [
  {
    id: 'hangarName',
    header: t('pages.parameters.event-sizing.hangar-name'),
    accessorFn: (row) => row.hangarName,
  },
  {
    id: 'fleetTypeName',
    header: t('pages.parameters.event-sizing.fleet-type-name'),
    accessorFn: (row) => row.fleetTypeName,
  },
  {
    id: 'fleetTypeSize',
    header: t('pages.parameters.event-sizing.size'),
    accessorFn: (row) => row.fleetTypeSize,
  },
];

export const initialEventSizingFormState: EventSizingFormState = {
  isNew: true,
  selectedEvent: {} as EventSizingParameters,
  values: {
    hangarName: '',
    fleetTypeName: '',
    fleetTypeSize: '',
  },
};

export const uploadErrorsColumns: ColumnDef<ParseExcelFileRow<EventSizingBatchSchema & EventSizingFileError>>[] = [
  {
    id: 'rowNumber',
    header: t('components.upload-batch.table.headers.row'),
    accessorFn: (row) => row.rowNum,
    cell: UploadBatchCell,
    size: 64,
  },
  {
    id: 'Revision Code',
    header: t('pages.parameters.event-sizing.revision-code'),
    accessorFn: (row) => row['Revision Code'],
    cell: UploadBatchCell,
    size: 128,
  },
  {
    id: 'Hangar Name',
    header: t('pages.parameters.event-sizing.hangar-name'),
    accessorFn: (row) => row['Hangar Name'],
    cell: UploadBatchCell,
  },
  {
    id: 'Fleet Type Name',
    header: t('pages.parameters.event-sizing.fleet-type-name'),
    accessorFn: (row) => row['Fleet Type Name'],
    cell: UploadBatchCell,
  },
  {
    id: 'Size (Lines)',
    header: t('pages.parameters.event-sizing.size'),
    accessorFn: (row) => row['Size (Lines)'],
    cell: UploadBatchCell,
  },
];
