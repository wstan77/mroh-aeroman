import dayjs from 'dayjs';
import { t } from 'i18next';

import { DATE } from 'constants/formats';
import { numberFormat } from 'utils';

import type { EngineeringFormState } from './engineering-types';
import type { ColumnDef } from '@tanstack/react-table';
import type { RevenueOptionsParameter } from 'types/api';

export const tableHeaders: ColumnDef<RevenueOptionsParameter>[] = [
  {
    id: 'customerCode',
    header: t('pages.revenue-options.engineering.table-header-customer-name'),
    accessorFn: (row) => row.customerCode,
  },
  {
    id: 'checkTypeName',
    header: t('pages.revenue-options.engineering.table-header-check-type-name'),
    accessorFn: (row) => row.checkTypeName,
  },
  {
    id: 'checkTypeAdditionalInfo',
    header: t('pages.revenue-options.engineering.table-header-additional-info-name'),
    accessorFn: (row) => row.checkTypeAdditionalInfo,
  },
  {
    id: 'aircraftTailNumber',
    header: t('pages.revenue-options.engineering.table-header-aircraft-name'),
    accessorFn: (row) => row.aircraftTailNumber,
  },
  {
    id: 'lineName',
    header: t('pages.revenue-options.engineering.table-header-line-name'),
    accessorFn: (row) => row.lineName,
  },
  {
    id: 'customerLine',
    header: t('pages.revenue-options.engineering.table-header-customer-line-name'),
    accessorFn: (row) => row.customerLine,
  },
  {
    id: 'workOrder',
    header: t('pages.revenue-options.engineering.table-header-work-order-name'),
    accessorFn: (row) => row.workOrder,
  },
  {
    id: 'dateIn',
    header: t('pages.revenue-options.engineering.table-header-date-in-name'),
    accessorFn: (row) => row.dateIn,
    cell: ({ row }) => {
      return row.original.dateIn ? dayjs(row.original.dateIn).format(DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH) : '------';
    },
  },
  {
    id: 'dateOut',
    header: t('pages.revenue-options.engineering.table-header-date-out-name'),
    accessorFn: (row) => row.dateOut,
    cell: ({ row }) => {
      return row.original.dateOut ? dayjs(row.original.dateOut).format(DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH) : '------';
    },
  },
  {
    id: 'registrationDate',
    header: t('pages.revenue-options.engineering.table-header-registration-date-name'),
    accessorFn: (row) => row.registrationDate,
    cell: ({ row }) => {
      return row.original.registrationDate
        ? dayjs(row.original.registrationDate).format(DATE.MONTH_YEAR_TWO_DIGIT_DASH)
        : '------';
    },
  },
  {
    id: 'engineeringBillableLaborHours',
    header: t('pages.revenue-options.engineering.table-header-blhs-engineering-name'),
    accessorFn: (row) => row.rubrics?.engineering?.billableLaborHours || '0',
  },
  {
    id: 'engineeringValue',
    header: t('pages.revenue-options.engineering.table-header-engineering-name'),
    accessorFn: (row) => row.rubrics?.engineering?.value,
    cell: ({ renderValue }) => {
      return renderValue() === null ? '$0.00' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
  },
  {
    id: 'comment',
    header: t('pages.revenue-options.engineering.table-header-comments-name'),
    accessorFn: (row) => row.comment,
  },
];

export const initialEngineeringFormState: EngineeringFormState = {
  isNew: true,
  selected: {} as RevenueOptionsParameter,
  values: {
    customerId: '',
    aircraftId: '',
    checkTypeId: '',
    lineId: '',
    workOrder: '',
    customerLine: '',
    isAssociatedToEvent: false,
    registrationDate: null as unknown as Date,
    comment: '',
    dateIn: [null, null],
    engineeringValue: '',
    engineeringBillableLaborHours: '',
  },
  revisionId: '',
};
