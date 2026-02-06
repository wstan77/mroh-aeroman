/* eslint-disable style/jsx-newline */
/* eslint-disable style/jsx-one-expression-per-line */
import { t } from 'i18next';

import type { ChangeLog } from './event-information-types';
import type { ColumnDef } from '@tanstack/react-table';

export const eventLogColumns: ColumnDef<ChangeLog>[] = [
  {
    id: 'date',
    header: t('pages.dynamic-view.event-information-modal.date'),
    accessorFn: (row) => row.date,
    size: 120,
  },
  {
    id: 'fieldChange',
    header: t('pages.dynamic-view.event-information-modal.field-change'),
    cell: ({ row }) => {
      const { field, recent_value } = row.original;

      return (
        <span>
          {`${field} updated to`} <span className="font-bold text-gray-600 underline">{recent_value}</span>
        </span>
      );
    },
    size: 180,
  },
  {
    id: 'editedBy',
    header: t('pages.dynamic-view.event-information-modal.edited-by'),
    accessorFn: (row) => row.username,
    size: 120,
  },
];
