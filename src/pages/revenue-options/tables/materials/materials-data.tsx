import dayjs from 'dayjs';
import { t } from 'i18next';

import { DATE } from 'constants/formats';
import { numberFormat } from 'utils';

import type { MaterialsFormState } from './materials-types';
import type { ColumnDef } from '@tanstack/react-table';
import type { RevenueOptionsParameter } from 'types/api';

export const materialsColumns: ColumnDef<RevenueOptionsParameter>[] = [
  {
    id: 'customerCode',
    header: t('pages.revenue-options.tables.material.columns.customer'),
    accessorFn: (row) => row.customerCode,
    enablePinning: true,
    size: 140,
  },
  {
    id: 'checkTypeName',
    header: t('pages.revenue-options.tables.material.columns.check-type'),
    accessorFn: (row) => row.checkTypeName,
    enablePinning: true,
    size: 160,
  },
  {
    id: 'checkTypeAdditionalInfo',
    header: t('pages.revenue-options.tables.material.columns.additional-info'),
    accessorFn: (row) => row.checkTypeAdditionalInfo,
    enablePinning: true,
    size: 176,
  },
  {
    id: 'aircraftTailNumber',
    header: t('pages.revenue-options.tables.material.columns.aircraft'),
    accessorFn: (row) => row.aircraftTailNumber,
    cell: ({ row }) => (
      <div className="line-clamp-2" title={row.original.aircraftTailNumber}>
        {row.original.aircraftTailNumber}
      </div>
    ),
    enablePinning: true,
    size: 180,
  },
  {
    id: 'lineName',
    header: t('pages.revenue-options.tables.material.columns.line'),
    accessorFn: (row) => row.lineName,
    enablePinning: true,
    size: 180,
  },
  {
    id: 'customerLine',
    header: t('pages.revenue-options.tables.material.columns.customer-line'),
    accessorFn: (row) => row.customerLine,
    size: 144,
  },
  {
    id: 'workOrder',
    header: t('pages.revenue-options.tables.material.columns.work-order'),
    accessorFn: (row) => row.workOrder,
    size: 128,
  },
  {
    id: 'dateIn',
    header: t('pages.revenue-options.tables.material.columns.date-in'),
    accessorFn: (row) => row.dateIn,
    cell: ({ row }) => {
      return row.original.dateIn ? dayjs(row.original.dateIn).format(DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH) : '------';
    },
    size: 128,
  },
  {
    id: 'dateOut',
    header: t('pages.revenue-options.tables.material.columns.date-out'),
    accessorFn: (row) => row.dateOut,
    cell: ({ row }) => {
      return row.original.dateOut ? dayjs(row.original.dateOut).format(DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH) : '------';
    },
    size: 128,
  },
  {
    id: 'registrationDate',
    header: t('pages.revenue-options.tables.material.columns.registration-date'),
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
    header: t('pages.revenue-options.tables.material.columns.airframe-blh'),
    accessorFn: (row) => row.rubrics?.airframe?.billableLaborHours,
    cell: ({ row }) => row.original.rubrics?.airframe?.billableLaborHours || '0',
    size: 180,
  },
  {
    id: 'airframeValue',
    header: t('pages.revenue-options.tables.material.columns.airframe-value'),
    accessorFn: (row) => row.rubrics?.airframe?.value,
    cell: ({ renderValue }) => {
      return renderValue() === null ? '$0.00' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
    size: 180,
  },
  {
    id: 'backshopBillableLaborHours',
    header: t('pages.revenue-options.tables.material.columns.backshop-blh'),
    accessorFn: (row) => row.rubrics?.backshop?.billableLaborHours,
    cell: ({ row }) => row.original.rubrics?.backshop?.billableLaborHours || '0',
    size: 180,
  },
  {
    id: 'backshopValue',
    header: t('pages.revenue-options.tables.material.columns.backshop-value'),
    accessorFn: (row) => row.rubrics?.backshop?.value,
    cell: ({ renderValue }) => {
      return renderValue() === null ? '$0.00' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
    size: 180,
  },
  {
    id: 'componentsBillableLaborHours',
    header: t('pages.revenue-options.tables.material.columns.components-blh'),
    accessorFn: (row) => row.rubrics?.components?.billableLaborHours,
    cell: ({ row }) => row.original.rubrics?.components?.billableLaborHours || '0',
    size: 180,
  },
  {
    id: 'componentsValue',
    header: t('pages.revenue-options.tables.material.columns.components-value'),
    accessorFn: (row) => row.rubrics?.components?.value,
    cell: ({ renderValue }) => {
      return renderValue() === null ? '$0.00' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
    size: 180,
  },
  {
    id: 'comment',
    header: t('pages.revenue-options.tables.material.columns.comment'),
    accessorFn: (row) => row.comment,
    cell: ({ row }) => row.original.comment || '-',
    size: 180,
  },
];

export const initialMaterialsFormState: MaterialsFormState = {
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
    componentsValue: '',
    componentsBillableLaborHours: '',
  },
  revisionId: '',
};
