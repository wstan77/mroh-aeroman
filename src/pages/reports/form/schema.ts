import { t } from 'i18next';
import { z } from 'zod';

const required = t('schemas.errors.required');

export type HmsReportForm = z.infer<typeof hsmReport>;

export const reportFilterSchema = z.object({
  opCo: z.string({ message: required }).min(1, { message: required }),
  revision: z.string({ message: required }).min(1, { message: required }),
  customers: z.array(z.object({}).passthrough()).optional(),
  fleetTypes: z.array(z.object({}).passthrough()).optional(),
  categories: z.array(z.object({}).passthrough()).optional(),
  dateRange: z.array(z.date()).nonempty(),
});

export const hsmReport = reportFilterSchema.extend({
  hmsVersion: z.string({
    message: t('pages.reports.validation.version'),
  }),
  distribution: z.string({
    message: t('pages.reports.validation.distribution'),
  }),
  flags: z.array(z.string()).optional(),
  overflow: z.string({
    message: t('pages.reports.validation.overflow'),
  }),
});

export const blhRevenueDatabaseSchema = z.object({
  opCo: z.string({ required_error: required }).min(1, { message: required }),

  revision: z.string({ required_error: required }).min(1, { message: required }),

  search: z
    .array(
      z
        .date({ required_error: t('schemas.errors.required') })
        .refine((val) => !Number.isNaN(val.getTime()), { message: t('schemas.errors.invalid-date') }),
    )
    .min(2, { message: t('schemas.errors.invalid-date-range') }),
});
