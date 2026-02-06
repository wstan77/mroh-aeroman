import { t } from 'i18next';

import { FamilyFleetBodyType } from './family-fleet-types';

import type { FamilyFleetFormState } from './family-fleet-types';
import type { ColumnDef } from '@tanstack/react-table';
import type { CustomerForFamilyFleet } from 'types/api';

export const tableHeaders: ColumnDef<CustomerForFamilyFleet>[] = [
  {
    id: t('pages.parameters.table-header-aircraft-manufacturer-id'),
    header: t('pages.parameters.table-header-aircraft-manufacturer'),
    cell: ({ row }) => <p className="w-full break-all uppercase">{row.original.aircraftManufacturer}</p>,
  },
  {
    id: t('pages.parameters.table-header-family-fleet-name-id'),
    header: t('pages.parameters.table-header-family-fleet-type'),
    accessorFn: (row) => row.familyFleetName,
  },
  {
    id: t('pages.parameters.table-header-body-type-id'),
    header: t('pages.parameters.table-header-body-type'),
    accessorFn: (row) => FamilyFleetBodyType[row.bodyType],
  },
];

export const familyFleetInitialFormState: FamilyFleetFormState = {
  isNew: true,
  selectedFamilyFleetId: undefined,
  values: {
    aircraftManufacturer: '',
    familyFleetName: '',
    bodyType: undefined,
  },
};
