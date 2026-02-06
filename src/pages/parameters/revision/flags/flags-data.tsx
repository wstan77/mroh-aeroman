import { t } from 'i18next';

import type { FlagsFormState } from './flags-types';
import type { ColumnDef } from '@tanstack/react-table';
import type { Flag } from 'types';

export const flagsColumns: ColumnDef<Flag>[] = [
  {
    id: 'flagOrder',
    header: t('pages.parameters.flags-parameter.table.headers.order'),
    accessorFn: (row) => row.flagOrder,
  },
  {
    id: 'flagName',
    header: t('pages.parameters.flags-parameter.table.headers.flag-name'),
    accessorFn: (row) => row.flagName,
  },
  {
    id: 'description',
    header: t('pages.parameters.flags-parameter.table.headers.description'),
    accessorFn: (row) => row.description,
  },
  {
    id: 'flagStatus',
    header: t('pages.parameters.flags-parameter.table.headers.status'),
    accessorFn: (row) => row.flagStatus,
  },
  {
    id: 'icon',
    header: t('pages.parameters.flags-parameter.table.headers.icon'),
    accessorFn: (row) => row.icon.iconUrl,
    cell: ({ row }) => <img src={row.original.icon.iconUrl} alt="Icon" style={{ width: '50px', height: '50px' }} />,
  },
];

export const initialFlagForm: FlagsFormState = {
  isNew: true,
  selectedFlag: undefined,
  values: {
    flagOrder: '',
    flagName: '',
    description: '',
    flagStatus: 'ACTIVE',
    icon: '',
  },
};
