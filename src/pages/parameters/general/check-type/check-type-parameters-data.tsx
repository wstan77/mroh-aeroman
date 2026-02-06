import { t } from 'i18next';

import UploadBatchCell from 'components/upload-batch/upload-batch-cell';

import type { CheckTypeBatchFileError, CheckTypeBatchSchema, CheckTypeFormState } from './check-type-parameters-types';
import type { ColumnDef } from '@tanstack/react-table';
import type { CheckTypeForParameters } from 'types/api/parameters/check-type/check-type';
import type { ParseExcelFileRow } from 'utils';

export const tableHeaders: ColumnDef<CheckTypeForParameters>[] = [
  {
    id: t('pages.parameters.table-header-check-type-name-id'),
    header: t('pages.parameters.table-header-check-type-name'),
    accessorFn: (row) => row.checkTypeName,
  },
  {
    id: t('pages.parameters.table-header-check-type-additional-information-id'),
    header: t('pages.parameters.table-header-check-type-additional-information'),
    accessorFn: (row) => row.additionalInformation,
  },
  {
    id: t('pages.parameters.table-header-pattern-id'),
    header: t('pages.parameters.table-header-pattern'),
    accessorFn: (row) => (row.patternId ? t('pages.parameters.yes') : t('pages.parameters.no')),
  },
];

export const initialCheckTypeParametersFormState: CheckTypeFormState = {
  isNew: true,
  selectedCheckType: undefined,
  patternOptions: [],
  values: {
    checkTypeName: '',
    additionalInformation: '',
    patternId: '',
  },
};

export const uploadErrorsColumns: ColumnDef<ParseExcelFileRow<CheckTypeBatchSchema & CheckTypeBatchFileError>>[] = [
  {
    id: 'rowNumber',
    header: t('components.upload-batch.table.headers.row'),
    accessorFn: (row) => row.rowNum,
    cell: UploadBatchCell,
    size: 64,
  },
  {
    id: 'CHECK TYPE NAME',
    header: t('pages.parameters.table-header-check-type-name'),
    cell: UploadBatchCell,
    accessorFn: (row) => row['CHECK TYPE NAME'],
  },
  {
    id: 'ADDITIONAL INFORMATION',
    header: t('pages.parameters.table-header-check-type-additional-information'),
    cell: UploadBatchCell,
    accessorFn: (row) => row['ADDITIONAL INFORMATION'],
  },
  {
    id: 'PATTERN',
    header: t('pages.parameters.table-header-pattern'),
    cell: UploadBatchCell,
    accessorFn: (row) => row.PATTERN,
  },
];
