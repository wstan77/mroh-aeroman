import { t } from 'i18next';

import ParametersStyles from '../../parameters-styles';

import type { LineFormState } from './line-type';
import type { ColumnDef, Row } from '@tanstack/react-table';
import type { LineForParameters } from 'types';

const { tableColorHeader, colorIcon } = ParametersStyles();

function renderColorCell(row: Row<LineForParameters>) {
  const { color } = row.original || {};

  return color ? (
    <div className={tableColorHeader()}>
      <span className={colorIcon()} style={{ backgroundColor: color }} />

      <span>{color}</span>
    </div>
  ) : undefined;
}

export const tableHeaders: ColumnDef<LineForParameters>[] = [
  {
    id: 'hangarName',
    header: t('pages.parameters.line.table.headers.hangar-name'),
    accessorFn: (row) => row.hangarName,
  },
  {
    id: 'lineCode',
    header: t('pages.parameters.line.table.headers.line-code'),
    accessorFn: (row) => row.lineCode,
  },
  {
    id: 'lineName',
    header: t('pages.parameters.line.table.headers.line-name'),
    accessorFn: (row) => row.lineName,
    size: 162,
  },
  {
    id: 'order',
    header: t('pages.parameters.line.table.headers.order'),
    accessorFn: (row) => row.order,
    size: 102,
  },
  {
    id: 'active',
    header: t('pages.parameters.line.table.headers.active'),
    accessorFn: (row) => (row.active ? t('pages.parameters.yes') : t('pages.parameters.no')),
    size: 102,
  },
  {
    id: 'color',
    header: t('pages.parameters.table-header-color'),
    cell: ({ row }) => renderColorCell(row),
    size: 186,
  },
];

export const initialLineFormState: LineFormState = {
  isNew: true,
  selectedLine: undefined,
  values: {
    hangarName: '',
    lineCode: '',
    lineName: '',
    order: '',
    active: '',
    color: undefined,
  },
};
