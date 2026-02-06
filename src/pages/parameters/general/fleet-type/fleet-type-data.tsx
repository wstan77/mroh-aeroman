import { t } from 'i18next';

import type { FleetTyperParametersFormState } from './fleet-type-types';
import type { ColumnDef } from '@tanstack/react-table';
import type { CustomerForFleetType } from 'types/api';

export const tableHeaders: ColumnDef<CustomerForFleetType>[] = [
  {
    id: t('pages.parameters.table-header-family-fleet-name-id'),
    header: t('pages.parameters.table-header-family-fleet-name'),
    cell: ({ row }) => <p className="uppercase">{row.original.familyFleetName}</p>,
  },
  {
    id: t('pages.parameters.table-header-fleet-type-name-id'),
    header: t('pages.parameters.table-header-fleet-type-name'),
    accessorFn: (row) => row.fleetTypeName,
  },
  {
    id: t('pages.parameters.table-header-pattern-id'),
    header: t('pages.parameters.table-header-pattern'),
    accessorFn: (row) => (row.patternId ? t('pages.parameters.yes') : t('pages.parameters.no')),
  },
  {
    id: t('pages.parameters.table-header-description-id'),
    header: t('pages.parameters.table-header-description'),
    accessorFn: (row) => row.description,
  },
];

export const fleetTypeParametersInitialFormState: FleetTyperParametersFormState = {
  isNew: true,
  selectedFleetType: undefined,
  patternOptions: [],
  values: {
    familyFleetName: '',
    fleetTypeName: '',
    patternId: '',
    description: '',
  },
};
