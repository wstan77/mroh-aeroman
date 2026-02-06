import { t } from 'i18next';

import type { TypeOfRevisionParametersFormState } from './type-of-revision-types';
import type { ColumnDef } from '@tanstack/react-table';
import type { TypeOfRevision } from 'types/api';

export const typeOfRevisionColumns: ColumnDef<TypeOfRevision>[] = [
  {
    id: t('pages.parameters.table-header-type-of-revision-name-id'),
    header: t('pages.parameters.table-header-type-of-revision-name'),
    accessorFn: (row) => row.revisionName,
    size: 250,
  },
  {
    id: t('pages.parameters.table-header-description-id'),
    header: t('pages.parameters.table-header-description'),
    accessorFn: (row) => row.description,
  },
];

export const typeOfRevisionParametersInitialFormState: TypeOfRevisionParametersFormState = {
  isNew: true,
  selectedTypeOfRevisionId: undefined,
  values: {
    revisionName: '',
    description: '',
  },
};
