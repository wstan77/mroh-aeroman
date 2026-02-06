import { t } from 'i18next';

import ParametersStyles from '../../parameters-styles';

import type { CustomerParametersFormState } from './customer-parameters-types';
import type { ColumnDef, Row } from '@tanstack/react-table';
import type { CustomerForParameters } from 'types/api';

const { tableColorHeader, colorIcon } = ParametersStyles();

function renderColorCell(row: Row<CustomerForParameters>) {
  const { colorHex } = row.original || {};

  return (
    <div className={tableColorHeader()}>
      <span className={colorIcon()} style={{ backgroundColor: colorHex }} />

      <span>{colorHex}</span>
    </div>
  );
}

export const tableHeaders: ColumnDef<CustomerForParameters>[] = [
  {
    id: t('pages.parameters.table-header-customer-name-id'),
    header: t('pages.parameters.table-header-customer-name'),
    accessorFn: (row) => row.name,
  },
  {
    id: t('pages.parameters.table-header-customer-code-id'),
    header: t('pages.parameters.table-header-customer-code'),
    accessorFn: (row) => row.code,
  },
  {
    id: t('pages.parameters.table-header-color-id'),
    header: t('pages.parameters.table-header-color'),
    cell: ({ row }) => renderColorCell(row),
  },
];

export const customerParametersInitialFormState: CustomerParametersFormState = {
  isNew: true,
  selectedCustomerParametersId: undefined,
  values: {
    name: '',
    code: '',
    colorHex: '',
  },
};
