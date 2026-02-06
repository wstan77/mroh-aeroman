import dayjs from 'dayjs';
import { t } from 'i18next';

import { FORMATS } from '../../../../constants';

import type { Flags, NonLinerDistribution, WorkOrder } from './events-syncronization-types';
import type { ColumnDef } from '@tanstack/react-table';

export const workOrderColumns: ColumnDef<WorkOrder>[] = [
  {
    id: 'workOrder',
    header: t('pages.dynamic-view.events-synchronization.table.work-order'),
    accessorFn: (row) => row.workOrderNumber,
    size: 30,
  },
  {
    id: 'customer',
    header: t('pages.dynamic-view.events-synchronization.table.customer'),
    accessorFn: (row) => row.customerCode,
    size: 30,
  },
  {
    id: 'additional information',
    header: t('pages.dynamic-view.events-synchronization.table.additional-information'),
    accessorFn: (row) => row.additionalInformation,
    size: 30,
  },
  {
    id: 'checkType',
    header: t('pages.dynamic-view.events-synchronization.table.check-type'),
    accessorFn: (row) => row.checkTypeName,
    size: 30,
  },
  {
    id: 'tail Number',
    header: t('pages.dynamic-view.events-synchronization.table.tail-number'),
    accessorFn: (row) => row.tailNumber,
    size: 30,
  },

  {
    id: 'dateIn',
    header: t('pages.dynamic-view.events-synchronization.table.date-in'),
    accessorFn: (row) => row.formattedDateIn,

    size: 20,
  },
  {
    id: 'dateOut',
    header: t('pages.dynamic-view.events-synchronization.table.date-out'),
    accessorFn: (row) => row.formattedDateOut,

    size: 20,
  },
];

export const FlagsColumns: ColumnDef<Flags>[] = [
  {
    id: 'flagTypeDisplayValue',
    header: t('pages.dynamic-view.events-synchronization.table.flag-type'),
    accessorFn: (row) => row.flagTypeDisplayValue,
    size: 30,
  },
  {
    id: 'workOrderNumber',
    header: t('pages.dynamic-view.events-synchronization.table.work-order'),
    accessorFn: (row) => row.workOrderNumber,
    size: 25,
  },
  {
    id: 'customerCode',
    header: t('pages.dynamic-view.events-synchronization.table.customer'),
    accessorFn: (row) => row.customerCode,
    size: 25,
  },
  {
    id: 'fleetTypeName',
    header: t('pages.dynamic-view.events-synchronization.table.fleet-type'),
    accessorFn: (row) => row.fleetTypeName,
    size: 30,
  },
  {
    id: 'checkTypeName',
    header: t('pages.dynamic-view.events-synchronization.table.check-type'),
    accessorFn: (row) => row.checkTypeName,
    size: 30,
  },
  {
    id: 'additionalInformation',
    header: t('pages.dynamic-view.events-synchronization.table.additional-information'),
    accessorFn: (row) => row.additionalInformation,
    size: 30,
  },

  {
    id: 'tailNumber',
    header: t('pages.dynamic-view.events-synchronization.table.tail-number'),
    accessorFn: (row) => row.tailNumber,
    size: 30,
  },
  {
    id: 'dateIn',
    header: t('pages.dynamic-view.events-synchronization.table.date-in'),
    accessorFn: (row) => row.dateIn,
    cell: ({ row }) => dayjs(row.original.dateIn).format(FORMATS.DATE.DAY_MONTH_YEAR_SLASH),
    size: 25,
  },
  {
    id: 'dateOut',
    header: t('pages.dynamic-view.events-synchronization.table.date-out'),
    accessorFn: (row) => row.dateOut,
    cell: ({ row }) => dayjs(row.original.dateOut).format(FORMATS.DATE.DAY_MONTH_YEAR_SLASH),
    size: 25,
  },
];

export const NonLinearDistributionColumns: ColumnDef<NonLinerDistribution>[] = [
  {
    id: 'customerCode',
    header: t('pages.dynamic-view.events-synchronization.table.customer'),
    accessorFn: (row) => row.customerCode,
    size: 30,
  },
  {
    id: 'fleetTypeName',
    header: t('pages.dynamic-view.events-synchronization.table.fleet-type'),
    accessorFn: (row) => row.fleetTypeName,
    size: 30,
  },
  {
    id: 'checkTypeName',
    header: t('pages.dynamic-view.events-synchronization.table.check-type'),
    accessorFn: (row) => row.checkTypeName,
    size: 30,
  },
  {
    id: 'additionalInformation',
    header: t('pages.dynamic-view.events-synchronization.table.additional-information'),
    accessorFn: (row) => row.additionalInformation,
    size: 40,
  },

  {
    id: 'tailNumber',
    header: t('pages.dynamic-view.events-synchronization.table.tail-number'),
    accessorFn: (row) => row.tailNumber,
    size: 30,
  },
  {
    id: 'formattedDateIn',
    header: t('pages.dynamic-view.events-synchronization.table.date-in'),
    accessorFn: (row) => row.formattedDateIn,
    size: 40,
  },
  {
    id: 'formattedDateOut',
    header: t('pages.dynamic-view.events-synchronization.table.date-out'),
    accessorFn: (row) => row.formattedDateOut,
    size: 40,
  },
];

export const status: ColumnDef<Flags | WorkOrder | NonLinerDistribution> = {
  id: 'status',
  header: t('pages.dynamic-view.events-synchronization.table.status'),
  accessorFn: (row) => row.status,
  size: 40,
};
