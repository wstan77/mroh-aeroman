import { t } from 'i18next';

import type { CategoryParametersFormState } from './category-types';
import type { ColumnDef } from '@tanstack/react-table';
import type { CategoryParameters } from 'types/api';

export const tableHeaders: ColumnDef<CategoryParameters>[] = [
  {
    id: t('pages.parameters.table-header-category-name-id'),
    header: t('pages.parameters.table-header-category-name'),
    accessorFn: (row) => row.categoryName,
  },
  {
    id: t('pages.parameters.table-header-initial probability-id'),
    header: t('pages.parameters.table-header-initial probability'),
    accessorFn: (row) => row.initialProbability,
  },
  {
    id: t('pages.parameters.table-header-end probability-id'),
    header: t('pages.parameters.table-header-end probability'),
    accessorFn: (row) => row.endProbability,
  },
];

export const CategoryParametersInitialFormState: CategoryParametersFormState = {
  isNew: true,
  selectedCategory: undefined,
  values: {
    categoryName: '',
    initialProbability: null,
    endProbability: null,
  },
};
