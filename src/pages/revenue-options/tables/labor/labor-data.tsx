import dayjs from 'dayjs';
import { t } from 'i18next';

import { DATE } from 'constants/formats';
import { numberFormat } from 'utils';

import type { LaborsFormState } from './labor-types';
import type { ColumnDef } from '@tanstack/react-table';
import type { RevenueOptionsParameter } from 'types';

export const laborColumns: ColumnDef<RevenueOptionsParameter>[] = [
  {
    id: 'customerCode',
    header: t('pages.revenue-options.tables.labor.columns.customer'),
    accessorFn: (row) => row.customerCode,
    enablePinning: true,
    size: 140,
  },
  {
    id: 'checkTypeName',
    header: t('pages.revenue-options.tables.labor.columns.check-type'),
    accessorFn: (row) => row.checkTypeName,
    enablePinning: true,
    size: 160,
  },
  {
    id: 'checkTypeAdditionalInfo',
    header: t('pages.revenue-options.tables.labor.columns.additional-info'),
    accessorFn: (row) => row.checkTypeAdditionalInfo,
    enablePinning: true,
    size: 176,
  },
  {
    id: 'aircraftTailNumber',
    header: t('pages.revenue-options.tables.labor.columns.aircraft'),
    accessorFn: (row) => row.aircraftTailNumber,
    cell: ({ row }) => <div title={row.original.aircraftTailNumber}>{row.original.aircraftTailNumber}</div>,
    enablePinning: true,
    size: 180,
  },
  {
    id: 'lineName',
    header: t('pages.revenue-options.tables.labor.columns.line'),
    accessorFn: (row) => row.lineName,
    enablePinning: true,
    size: 180,
  },
  {
    id: 'customerLine',
    header: t('pages.revenue-options.tables.labor.columns.customer-line'),
    accessorFn: (row) => row.customerLine,
    size: 144,
  },
  {
    id: 'workOrder',
    header: t('pages.revenue-options.tables.labor.columns.work-order'),
    accessorFn: (row) => row.workOrder,
    size: 128,
  },
  {
    id: 'dateIn',
    header: t('pages.revenue-options.tables.labor.columns.date-in'),
    accessorFn: (row) => row.dateIn,
    cell: ({ row }) => {
      return row.original.dateIn ? dayjs(row.original.dateIn).format(DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH) : '------';
    },
    size: 128,
  },
  {
    id: 'dateOut',
    header: t('pages.revenue-options.tables.labor.columns.date-out'),
    accessorFn: (row) => row.dateOut,
    cell: ({ row }) => {
      return row.original.dateOut ? dayjs(row.original.dateOut).format(DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH) : '------';
    },
    size: 128,
  },
  {
    id: 'registrationDate',
    header: t('pages.revenue-options.tables.labor.columns.registration-date'),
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
    header: t('pages.revenue-options.tables.labor.columns.airframe-blh'),
    accessorFn: (row) => row.rubrics?.airframe?.billableLaborHours,
    cell: ({ row }) => row.original.rubrics?.airframe?.billableLaborHours || '-',
    size: 180,
  },
  {
    id: 'airframeValue',
    header: t('pages.revenue-options.tables.labor.columns.airframe-value'),
    accessorFn: (row) => row.rubrics?.airframe?.value,
    cell: ({ renderValue }) => {
      return renderValue() === null ? '-' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
    size: 180,
  },
  {
    id: 'backshopBillableLaborHours',
    header: t('pages.revenue-options.tables.labor.columns.backshop-blh'),
    accessorFn: (row) => row.rubrics?.backshop?.billableLaborHours,
    cell: ({ row }) => row.original.rubrics?.backshop?.billableLaborHours || '0',
    size: 180,
  },
  {
    id: 'backshopValue',
    header: t('pages.revenue-options.tables.labor.columns.backshop-value'),
    accessorFn: (row) => row.rubrics?.backshop?.value,
    cell: ({ renderValue }) => {
      return renderValue() === null ? '$0.00' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
    size: 180,
  },
  {
    id: 'engineeringBillableLaborHours',
    header: t('pages.revenue-options.tables.labor.columns.engineering-blh'),
    accessorFn: (row) => row.rubrics?.engineering?.billableLaborHours,
    cell: ({ row }) => row.original.rubrics?.engineering?.billableLaborHours || '0',
    size: 180,
  },
  {
    id: 'engineeringValue',
    header: t('pages.revenue-options.tables.labor.columns.engineering-value'),
    accessorFn: (row) => row.rubrics?.engineering?.value,
    cell: ({ renderValue }) => {
      return renderValue() === null ? '$0.00' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
    size: 180,
  },
  {
    id: 'ndtBillableLaborHours',
    header: t('pages.revenue-options.tables.labor.columns.ndt-blh'),
    accessorFn: (row) => row.rubrics?.nonDestructiveTest?.billableLaborHours,
    cell: ({ row }) => row.original.rubrics?.nonDestructiveTest?.billableLaborHours || '0',
    size: 180,
  },
  {
    id: 'ndtValue',
    header: t('pages.revenue-options.tables.labor.columns.ndt-value'),
    accessorFn: (row) => row.rubrics?.nonDestructiveTest?.value,
    cell: ({ renderValue }) => {
      return renderValue() === null ? '$0.00' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
    size: 180,
  },
  {
    id: 'interiorsBillableLaborHours',
    header: t('pages.revenue-options.tables.labor.columns.interiors-blh'),
    accessorFn: (row) => row.rubrics?.interiors?.billableLaborHours,
    cell: ({ row }) => row.original.rubrics?.interiors?.billableLaborHours || '0',
    size: 180,
  },
  {
    id: 'interiorsValue',
    header: t('pages.revenue-options.tables.labor.columns.interiors-value'),
    accessorFn: (row) => row.rubrics?.interiors?.value,
    cell: ({ renderValue }) => {
      return renderValue() === null ? '$0.00' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
    size: 180,
  },
  {
    id: 'componentsBillableLaborHours',
    header: t('pages.revenue-options.tables.labor.columns.components-blh'),
    accessorFn: (row) => row.rubrics?.components?.billableLaborHours,
    cell: ({ row }) => row.original.rubrics?.components?.billableLaborHours || '0',
    size: 180,
  },
  {
    id: 'componentsValue',
    header: t('pages.revenue-options.tables.labor.columns.components-value'),
    accessorFn: (row) => row.rubrics?.components?.value,
    cell: ({ renderValue }) => {
      return renderValue() === null ? '$0.00' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
    size: 180,
  },
  {
    id: 'paintBillableLaborHours',
    header: t('pages.revenue-options.tables.labor.columns.paint-blh'),
    accessorFn: (row) => row.rubrics?.paint?.billableLaborHours,
    cell: ({ row }) => row.original.rubrics?.paint?.billableLaborHours || '0',
    size: 180,
  },
  {
    id: 'paintValue',
    header: t('pages.revenue-options.tables.labor.columns.paint-value'),
    accessorFn: (row) => row.rubrics?.paint?.value,
    cell: ({ renderValue }) => {
      return renderValue() === null ? '$0.00' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
    size: 180,
  },
  {
    id: 'comment',
    header: t('pages.revenue-options.tables.labor.columns.comment'),
    accessorFn: (row) => row.comment,
    cell: ({ row }) => row.original.comment || '-',
    size: 180,
  },
];

export const initialLaborsFormState: LaborsFormState = {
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
    backshopValue: '',
    backshopBillableLaborHours: '',
    engineeringBillableLaborHours: '',
    engineeringValue: '',
    ndtBillableLaborHours: '',
    ndtValue: '',
    interiorsBillableLaborHours: '',
    interiorsValue: '',
    componentsValue: '',
    componentsBillableLaborHours: '',
    paintBillableLaborHours: '',
    paintValue: '',
  },
  revisionId: '',
};
