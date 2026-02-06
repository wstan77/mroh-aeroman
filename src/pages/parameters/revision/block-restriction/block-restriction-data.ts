import dayjs from 'dayjs';
import { t } from 'i18next';

import { DATE } from 'constants/formats';

import type { BlockRestrictionFormState } from './block-restriction-types';
import type { ColumnDef } from '@tanstack/react-table';
import type { BlockRestriction } from 'types';

export const blockRestrictionColumns: ColumnDef<BlockRestriction>[] = [
  {
    id: t('pages.parameters.block-restriction-parameters.table.headers.line-id'),
    header: t('pages.parameters.block-restriction-parameters.table.headers.line'),
    accessorFn: (row) => row.lineName,
  },
  {
    id: t('pages.parameters.block-restriction-parameters.table.headers.description-id'),
    header: t('pages.parameters.block-restriction-parameters.table.headers.description'),
    accessorFn: (row) => row.description,
  },
  {
    id: t('pages.parameters.block-restriction-parameters.table.headers.initial-date-id'),
    header: t('pages.parameters.block-restriction-parameters.table.headers.initial-date'),
    accessorFn: (row) => dayjs(row.initialDate).format(DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH),
  },

  {
    id: t('pages.parameters.block-restriction-parameters.table.headers.end-date-id'),
    header: t('pages.parameters.block-restriction-parameters.table.headers.end-date'),
    accessorFn: (row) => dayjs(row.endDate).format(DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH),
  },
];

export const initialBlockRestrictionFormState: BlockRestrictionFormState = {
  isNew: true,
  selectedBlockRestriction: undefined,
  values: {
    lineId: '',
    initialDate: null,
    endDate: null,
    description: '',
  },
};
