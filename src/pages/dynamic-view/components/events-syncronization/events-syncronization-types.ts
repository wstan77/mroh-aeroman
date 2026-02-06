import { t } from 'i18next';
import { z } from 'zod';

import type { ApiPaginatedGetParams } from 'types';

export interface WorkOrder {
  status?: string;
  eventId: string;
  workOrderNumber: string;
  dateIn: Date;
  dateOut: Date;
  customerCode: string;
  checkTypeName: string;
  additionalInformation: string;
  tailNumber: string;
  fleetTypeName: string;
  formattedDateOut: string;
  formattedDateIn: string;
}

export interface Flags {
  status?: string;
  eventId: string;
  workOrderNumber: string;
  dateIn: Date;
  dateOut: Date;
  customerCode: string;
  checkTypeName: string;
  additionalInformation: string;
  tailNumber: string;
  fleetTypeName: string;
  flagPrefix: string;
  flagType: string;
  flagTypeDisplayValue: string;
  formattedDateIn: string;
  formattedDateOut: string;
  __rowId?: string;
}

export type FlagsGetParams = ApiPaginatedGetParams & {
  startDate?: string | null;
  endDate?: string | null;
  flagPrefix?: string;
};

export type SyncGetParams = ApiPaginatedGetParams & {
  startDate?: string | null;
  endDate?: string | null;
};

export interface NonLinerDistribution {
  status?: string;
  eventId: string;
  workOrderNumber: string;
  dateIn: Date;
  dateOut: Date;
  customerCode: string;
  checkTypeName: string;
  additionalInformation: string;
  tailNumber: string;
  fleetTypeName: string;
  formattedDateIn: string;
  formattedDateOut: string;
}

export const requiredDate = z.preprocess(
  (val) => (val === null || val === '' ? undefined : val),
  z.date({ required_error: t('schemas.errors.invalid-date-range'), invalid_type_error: t('schemas.errors.invalid-date') }),
);

export const workOrderSchema = z.object({
  search: z.array(requiredDate).length(2, { message: t('schemas.errors.invalid-date-range') }),
});

export type WorkOrderSchema = z.infer<typeof workOrderSchema>;
