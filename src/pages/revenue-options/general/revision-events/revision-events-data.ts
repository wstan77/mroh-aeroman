import { t } from 'i18next';

import { numberFormat } from 'utils';

import type { ColumnDef } from '@tanstack/react-table';

export interface RevisionEvent {
  customerLine: string;
  customerCode: string;
  checkType: string;
  additionalInformation: string;
  shipNumber: string;
  tailNumber: string;
  dateIn: string;
  dateOut: string;
  tat: number;
  workOrder: string;
  category: string;
  blhsAirframe: number;
  airframeAmount: number;
  blhsBackshop: number;
  backshopAmount: number;
  blhsEngineering: number;
  engineeringAmount: number;
  blhsInterior: number;
  interiorAmount: number;
  blhsNdt: number;
  ndtAmount: number;
  blhsComponents: number;
  componentsAmount: number;
  blhsPaint: number;
  paintAmount: number;
  totalRevenue: number;
  airframeMaterial: number;
  airframeMaterialRate: number;
  backshopMaterial: number;
  backshopMaterialRate: number;
  componentsMaterial: number;
  componentMaterialRate: number;
  totalMaterial: number;
  miscellaneous: number;
  miscellaneousRate: number;
  be: number;
  id: string;
  eventId: string;
}

export const revisionEventColumns: ColumnDef<RevisionEvent>[] = [
  {
    id: t('pages.revenue-options.revision-events.table.headers.customer-line-id'),
    header: t('pages.revenue-options.revision-events.table.headers.customer-line'),
    accessorFn: (row) => row.customerLine,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.customer-code-id'),
    header: t('pages.revenue-options.revision-events.table.headers.customer-code'),
    accessorFn: (row) => row.customerCode,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.check-type-id'),
    header: t('pages.revenue-options.revision-events.table.headers.check-type'),
    accessorFn: (row) => row.checkType,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.additional-information-id'),
    header: t('pages.revenue-options.revision-events.table.headers.additional-information'),
    accessorFn: (row) => row.additionalInformation,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.ship-number-id'),
    header: t('pages.revenue-options.revision-events.table.headers.ship-number'),
    accessorFn: (row) => row.shipNumber,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.tail-number-id'),
    header: t('pages.revenue-options.revision-events.table.headers.tail-number'),
    accessorFn: (row) => row.tailNumber,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.date-in-id'),
    header: t('pages.revenue-options.revision-events.table.headers.date-in'),
    accessorFn: (row) => row.dateIn,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.date-out-id'),
    header: t('pages.revenue-options.revision-events.table.headers.date-out'),
    accessorFn: (row) => row.dateOut,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.tat-id'),
    header: t('pages.revenue-options.revision-events.table.headers.tat'),
    accessorFn: (row) => row.tat,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.work-order-id'),
    header: t('pages.revenue-options.revision-events.table.headers.work-order'),
    accessorFn: (row) => row.workOrder,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.category-id'),
    header: t('pages.revenue-options.revision-events.table.headers.category'),
    accessorFn: (row) => row.category,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.blhs-airframe-id'),
    header: t('pages.revenue-options.revision-events.table.headers.blhs-airframe'),
    accessorFn: (row) => row.blhsAirframe,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.airframe-cost-id'),
    header: t('pages.revenue-options.revision-events.table.headers.airframe-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.airframeAmount, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.blhs-backshop-id'),
    header: t('pages.revenue-options.revision-events.table.headers.blhs-backshop'),
    accessorFn: (row) => row.blhsBackshop,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.backshop-cost-id'),
    header: t('pages.revenue-options.revision-events.table.headers.backshop-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.backshopAmount, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.blhs-engineering-id'),
    header: t('pages.revenue-options.revision-events.table.headers.blhs-engineering'),
    accessorFn: (row) => row.blhsEngineering,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.engineering-cost-id'),
    header: t('pages.revenue-options.revision-events.table.headers.engineering-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.engineeringAmount, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.blhs-interior-id'),
    header: t('pages.revenue-options.revision-events.table.headers.blhs-interior'),
    accessorFn: (row) => row.blhsInterior,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.interior-cost-id'),
    header: t('pages.revenue-options.revision-events.table.headers.interior-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.interiorAmount, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.blhs-ndt-id'),
    header: t('pages.revenue-options.revision-events.table.headers.blhs-ndt'),
    accessorFn: (row) => row.blhsNdt,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.ndt-cost-id'),
    header: t('pages.revenue-options.revision-events.table.headers.ndt-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.ndtAmount, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.blhs-components-id'),
    header: t('pages.revenue-options.revision-events.table.headers.blhs-components'),
    accessorFn: (row) => row.blhsComponents,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.components-cost-id'),
    header: t('pages.revenue-options.revision-events.table.headers.components-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.componentsAmount, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.blhs-paint-id'),
    header: t('pages.revenue-options.revision-events.table.headers.blhs-paint'),
    accessorFn: (row) => row.blhsPaint,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.paint-cost-id'),
    header: t('pages.revenue-options.revision-events.table.headers.paint-cost'),
    accessorFn: (row) => `${numberFormat({ value: row.paintAmount, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.total-revenue-id'),
    header: t('pages.revenue-options.revision-events.table.headers.total-revenue'),
    accessorFn: (row) => `${numberFormat({ value: row.totalRevenue, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.airframe-material-id'),
    header: t('pages.revenue-options.revision-events.table.headers.airframe-material'),
    accessorFn: (row) => `${numberFormat({ value: row.airframeMaterial, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.airframe-material-rate-id'),
    header: t('pages.revenue-options.revision-events.table.headers.airframe-material-rate'),
    accessorFn: (row) => `${numberFormat({ value: row.airframeMaterialRate, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.backshop-material-id'),
    header: t('pages.revenue-options.revision-events.table.headers.backshop-material'),
    accessorFn: (row) => `${numberFormat({ value: row.backshopMaterial, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.backshop-material-rate-id'),
    header: t('pages.revenue-options.revision-events.table.headers.backshop-material-rate'),
    accessorFn: (row) => row.backshopMaterialRate,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.components-material-id'),
    header: t('pages.revenue-options.revision-events.table.headers.components-material'),
    accessorFn: (row) => `${numberFormat({ value: row.componentsMaterial, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.component-material-rate-id'),
    header: t('pages.revenue-options.revision-events.table.headers.component-material-rate'),
    accessorFn: (row) => row.componentMaterialRate,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.total-material-id'),
    header: t('pages.revenue-options.revision-events.table.headers.total-material'),
    accessorFn: (row) => `${numberFormat({ value: row.totalMaterial, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.miscellaneous-id'),
    header: t('pages.revenue-options.revision-events.table.headers.miscellaneous'),
    accessorFn: (row) => `${numberFormat({ value: row.miscellaneous, style: 'currency' })}`,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.miscellaneous-rate-id'),
    header: t('pages.revenue-options.revision-events.table.headers.miscellaneous-rate'),
    accessorFn: (row) => row.miscellaneousRate,
  },
  {
    id: t('pages.revenue-options.revision-events.table.headers.be-id'),
    header: t('pages.revenue-options.revision-events.table.headers.be'),
    accessorFn: (row) => row.be,
  },
];
