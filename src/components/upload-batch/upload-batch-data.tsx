import type { ColumnDef } from '@tanstack/react-table';
import type { ErrorRow } from 'types';

export const uploadBatchErrorColumns: ColumnDef<ErrorRow>[] = [
  {
    id: 'row',
    header: 'Row',
    accessorFn: (row) => row.rowNumber,
    meta: {
      className: 'w-16 [&_div]:justify-center',
    },
  },
  {
    id: 'error',
    header: 'Error',
    accessorFn: (row) => row.errors[0].message,
    cell: (row) => <p className="text-center text-body-xxs-regular text-[#475467]">{row.row.original.errors[0].message}</p>,
    meta: {
      className: ' [&_div]:justify-center',
    },
  },
];
