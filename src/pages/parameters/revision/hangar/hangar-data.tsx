import { t } from 'i18next';

import ParametersStyles from 'pages/parameters/parameters-styles';

import type { HangarFormState } from './hangar-types';
import type { ColumnDef, Row } from '@tanstack/react-table';
import type { Hangar } from 'types/api';

const { tableColorHeader, colorIcon } = ParametersStyles();

function renderColorCell(row: Row<Hangar>) {
  const { color } = row.original || {};

  return (
    <div className={tableColorHeader()}>
      <span className={colorIcon()} style={{ backgroundColor: color }} />

      <span>{color}</span>
    </div>
  );
}

export const tableHeaders: ColumnDef<Hangar>[] = [
  {
    id: t('pages.parameters.table-header-hangar-code-name-id'),
    header: t('pages.parameters.table-header-hangar-code-name'),
    accessorFn: (row) => row.hangarCode,
    size: 200,
  },
  {
    id: t('pages.parameters.table-header-hangar-name-id'),
    header: t('pages.parameters.table-header-hangar-name'),
    accessorFn: (row) => row.hangarName,
    size: 200,
  },
  {
    id: t('pages.parameters.table-header-order-id'),
    header: t('pages.parameters.table-header-order-name'),
    accessorFn: (row) => row.order,
    size: 200,
  },
  {
    id: t('pages.parameters.table-header-active-id'),
    header: t('pages.parameters.table-header-active-name'),
    accessorFn: (row) => (row.active ? t('pages.parameters.yes') : t('pages.parameters.no')),
    size: 200,
  },
  {
    id: t('pages.parameters.table-header-overflow-id'),
    header: t('pages.parameters.table-header-overflow-name'),
    accessorFn: (row) => (row.overflow ? t('pages.parameters.yes') : t('pages.parameters.no')),
    size: 200,
  },
  {
    id: t('pages.parameters.table-header-color-id'),
    header: t('pages.parameters.table-header-color-name'),
    accessorFn: (row) => row.color,
    cell: ({ row }) => renderColorCell(row),
    size: 180,
  },
  {
    id: t('pages.parameters.table-header-restricted-fleet-id'),
    header: t('pages.parameters.table-header-restricted-fleet-name'),
    accessorFn: (row) => row.familyFleets,
    cell: ({ row }) => {
      const { familyFleets } = row.original || {};

      return familyFleets.map((item) => item.name).join(', ');
    },
    size: 220,
  },
];

export const initialHangarFormState: HangarFormState = {
  isNew: true,
  selectedHangar: undefined,
  values: {
    hangarCode: '',
    hangarName: '',
    order: '',
    active: '',
    overflow: '',
    color: '',
    familyFleetIds: [],
  },
};
