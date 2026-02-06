import { t } from 'i18next';

import { numberFormat } from 'utils';

import type { RateFormState } from './rates-types';
import type { ColumnDef } from '@tanstack/react-table';
import type { Rate } from 'types';

export const tableHeaders: ColumnDef<Rate>[] = [
  {
    id: 'level',
    header: t('pages.revenue-options.tables.rates.columns.rate-level'),
    accessorFn: (row) => row.level,
  },
  {
    id: 'year',
    header: t('pages.revenue-options.tables.rates.columns.year'),
    accessorFn: (row) => row.year,
  },
  {
    id: 'customerCode',
    header: t('pages.revenue-options.tables.rates.columns.customer'),
    accessorFn: (row) => row.customerCode,
  },
  {
    id: 'checkType',
    header: t('pages.revenue-options.tables.rates.columns.check-type'),
    accessorFn: (row) => row.checkTypeName || t('texts.not-applicable'),
  },
  {
    id: 'fleetType',
    header: t('pages.revenue-options.tables.rates.columns.fleet-type'),
    accessorFn: (row) => row.fleetTypeName || t('texts.not-applicable'),
  },
  {
    id: 'airframeRate',
    header: t('pages.revenue-options.tables.rates.columns.airframe-rate'),
    accessorFn: (row) => row.airframeRate ?? '0',
    cell: ({ renderValue }) => {
      return renderValue() === null ? '-' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
  },
  {
    id: 'backshopRate',
    header: t('pages.revenue-options.tables.rates.columns.backshop-rate'),
    accessorFn: (row) => row.backshopRate ?? '0',
    cell: ({ renderValue }) => {
      return renderValue() === null ? '-' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
  },
  {
    id: 'engineeringRate',
    header: t('pages.revenue-options.tables.rates.columns.engineering-rate'),
    accessorFn: (row) => row.engineeringRate ?? '0',
    cell: ({ renderValue }) => {
      return renderValue() === null ? '-' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
  },
  {
    id: 'interiorRate',
    header: t('pages.revenue-options.tables.rates.columns.interior-rate'),
    accessorFn: (row) => row.interiorsRate ?? '0',
    cell: ({ renderValue }) => {
      return renderValue() === null ? '-' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
  },
  {
    id: 'ndtRate',
    header: t('pages.revenue-options.tables.rates.columns.ndt-rate'),
    accessorFn: (row) => row.ndtRate ?? '0',
    cell: ({ renderValue }) => {
      return renderValue() === null ? '-' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
  },
  {
    id: 'componentsRate',
    header: t('pages.revenue-options.tables.rates.columns.components-rate'),
    accessorFn: (row) => row.componentsRate ?? '0',
    cell: ({ renderValue }) => {
      return renderValue() === null ? '-' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
  },
  {
    id: 'paintRate',
    header: t('pages.revenue-options.tables.rates.columns.paint-rate'),
    accessorFn: (row) => row.paintRate ?? '0',
    cell: ({ renderValue }) => {
      return renderValue() === null ? '-' : numberFormat({ value: renderValue(), maximumFractionDigits: 5 });
    },
  },
  {
    id: 'comments',
    header: t('pages.revenue-options.tables.rates.columns.comments'),
    accessorFn: (row) => row.comments,
  },
];

export const initialRateFormState: RateFormState = {
  isNew: true,
  selected: {} as Rate,
  values: {
    level: '',
    customerId: '',
    opcoId: '',
    checkTypeId: '',
    fleetTypeId: '',
    airframeRate: '',
    backshopRate: '',
    comments: '',
    componentsRate: '',
    engineeringRate: '',
    interiorsRate: '',
    ndtRate: '',
    paintRate: '',
    year: null,
  },
  revisionId: '',
};
