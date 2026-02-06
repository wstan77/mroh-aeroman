import dayjs from 'dayjs';
import { t } from 'i18next';

import { DATE } from 'constants/formats';
import { numberFormat } from 'utils';

import type { MiscellaneousFormState } from './miscellaneous-types';
import type { ColumnDef } from '@tanstack/react-table';
import type { RevenueOptionsParameter } from 'types/api';

export const miscellaneousColumns: ColumnDef<RevenueOptionsParameter>[] = [
  {
    id: 'customerCode',
    header: t('pages.revenue-options.tables.miscellaneous.columns.customer'),
    accessorFn: (row) => row.customerCode,
    enablePinning: true,
    size: 140,
  },
  {
    id: 'checkTypeName',
    header: t('pages.revenue-options.tables.miscellaneous.columns.check-type'),
    accessorFn: (row) => row.checkTypeName,
    enablePinning: true,
    size: 160,
  },
  {
    id: 'checkTypeAdditionalInfo',
    header: t('pages.revenue-options.tables.miscellaneous.columns.additional-info'),
    accessorFn: (row) => row.checkTypeAdditionalInfo,
    enablePinning: true,
    size: 176,
  },
  {
    id: 'aircraftTailNumber',
    header: t('pages.revenue-options.tables.miscellaneous.columns.aircraft'),
    accessorFn: (row) => row.aircraftTailNumber,
    cell: ({ row }) => <div title={row.original.aircraftTailNumber}>{row.original.aircraftTailNumber}</div>,
    enablePinning: true,
    size: 220,
  },
  {
    id: 'lineName',
    header: t('pages.revenue-options.tables.miscellaneous.columns.line'),
    accessorFn: (row) => row.lineName,
    enablePinning: true,
    size: 180,
  },
  {
    id: 'customerLine',
    header: t('pages.revenue-options.tables.miscellaneous.columns.customer-line'),
    accessorFn: (row) => row.customerLine,
    size: 144,
  },
  {
    id: 'workOrder',
    header: t('pages.revenue-options.tables.miscellaneous.columns.work-order'),
    accessorFn: (row) => row.workOrder,
    size: 128,
  },
  {
    id: 'dateIn',
    header: t('pages.revenue-options.tables.miscellaneous.columns.date-in'),
    accessorFn: (row) => row.dateIn,
    cell: ({ row }) => {
      return row.original.dateIn ? dayjs(row.original.dateIn).format(DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH) : '------';
    },
    size: 128,
  },
  {
    id: 'dateOut',
    header: t('pages.revenue-options.tables.miscellaneous.columns.date-out'),
    accessorFn: (row) => row.dateOut,
    cell: ({ row }) => {
      return row.original.dateOut ? dayjs(row.original.dateOut).format(DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH) : '------';
    },
    size: 128,
  },
  {
    id: 'registrationDate',
    header: t('pages.revenue-options.tables.miscellaneous.columns.registration-date'),
    accessorFn: (row) => row.registrationDate,
    cell: ({ row }) => {
      return row.original.registrationDate
        ? dayjs(row.original.registrationDate).format(DATE.MONTH_YEAR_TWO_DIGIT_DASH)
        : '------';
    },
    size: 180,
  },
  {
    id: 'airframeBillableLaborHours',
    header: t('pages.revenue-options.tables.miscellaneous.columns.airframe-blh'),
    accessorFn: (row) => row.rubrics?.airframe?.billableLaborHours,
    cell: ({ row }) => row.original.rubrics?.airframe?.billableLaborHours || '0',
    size: 180,
  },
  {
    id: 'airframeValue',
    header: t('pages.revenue-options.tables.miscellaneous.columns.airframe-value'),
    accessorFn: (row) => row.rubrics?.airframe?.value,
    cell: ({ renderValue }) => {
      return renderValue() === null ? '$0.00' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
    size: 180,
  },
  {
    id: 'miscellaneousValue',
    header: t('pages.revenue-options.tables.miscellaneous.columns.miscellaneous'),
    accessorFn: (row) => row.rubrics?.miscellaneous?.value,
    cell: ({ renderValue }) => {
      return renderValue() === null ? '$0.00' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
    size: 180,
  },
  {
    id: 'comment',
    header: t('pages.revenue-options.tables.miscellaneous.columns.comment'),
    accessorFn: (row) => row.comment,
    cell: ({ row }) => row.original.comment || '-',
    size: 180,
  },
];

export const initialMiscellaneousFormState: MiscellaneousFormState = {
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
    airframeValue: '',
    airframeBillableLaborHours: '',
    miscellaneousValue: '',
  },
  revisionId: '',
};
