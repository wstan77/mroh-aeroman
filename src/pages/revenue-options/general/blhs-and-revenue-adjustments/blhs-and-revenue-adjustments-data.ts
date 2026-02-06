import { t } from 'i18next';

import { numberFormat } from 'utils';

import type { ColumnDef } from '@tanstack/react-table';

export type AdjustmentRecord = {
  adjustmentId: string;
  applied: boolean;
  typeOfAdjustment: string;
  year: number;
  month: string;
  customerCode: string;
  tailNumber: string;
  checkType: string;
  blhsAirframe: number;
  dollarAirframe: number;
  blhsInteriors: number;
  dollarInteriors: number;
  blhsEngineering: number;
  dollarEngineering: number;
  dollarAirframeMaterial: number;
  dollarMiscellaneous: number;
  blhsNdt: number;
  dollarNdt: number;
  blhsBackshop: number;
  dollarBackshop: number;
  dollarBackshopMaterial: number;
  blhsComponents: number;
  dollarComponents: number;
  dollarComponentsMaterial: number;
  blhsPaint: number;
  dollarPaint: number;
  revisionCode: number;
};

export const blhsAndRevenueAdjustmentColumns: ColumnDef<AdjustmentRecord>[] = [
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.typeof-adjustment-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.typeof-adjustment'),
    accessorFn: (row) => row.typeOfAdjustment,
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.year-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.year'),
    accessorFn: (row) => row.year,
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.month-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.month'),
    accessorFn: (row) => row.month,
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.customer-code-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.customer-code'),
    accessorFn: (row) => row.customerCode,
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.tail-number-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.aircraft-number'),
    accessorFn: (row) => row.tailNumber,
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.check-type-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.check-type'),
    accessorFn: (row) => row.checkType,
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.blhs-airframe-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.blhs-airframe'),
    accessorFn: (row) => row.blhsAirframe ?? '0',
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.airframe-cost-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.airframe-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.dollarAirframe, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.blhs-interiors-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.blhs-interiors'),
    accessorFn: (row) => row.blhsInteriors ?? '0',
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.interiors-cost-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.interiors-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.dollarInteriors, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.blhs-engineering-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.blhs-engineering'),
    accessorFn: (row) => row.blhsEngineering ?? '0',
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.engineering-cost-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.engineering-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.dollarEngineering, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.airframe-material-cost-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.airframe-material-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.dollarAirframeMaterial, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.miscellaneous-cost-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.miscellaneous-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.dollarMiscellaneous, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.blhs-ndt-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.blhs-ndt'),
    accessorFn: (row) => row.blhsNdt ?? '0',
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.ndt-cost-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.ndt-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.dollarNdt, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.blhs-backshop-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.blhs-backshop'),
    accessorFn: (row) => row.blhsBackshop ?? '0',
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.backshop-cost-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.backshop-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.dollarBackshop, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.backshop-material-cost-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.backshop-material-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.dollarBackshopMaterial, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.blhs-components-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.blhs-components'),
    accessorFn: (row) => row.blhsComponents ?? '0',
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.components-cost-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.components-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.dollarComponents, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.components-material-cost-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.components-material-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.dollarComponentsMaterial, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.blhs-paint-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.blhs-paint'),
    accessorFn: (row) => row.blhsPaint ?? '0',
  },
  {
    id: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.paint-cost-id'),
    header: t('pages.revenue-options.blhs-revenue-adjustments.table.headers.paint-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.dollarPaint, style: 'currency' })}`,
  },
];
