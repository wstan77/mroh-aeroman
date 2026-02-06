import dayjs from 'dayjs';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import { t } from 'i18next';
import { z } from 'zod';

import { hasNoExtraSpaces } from 'utils/validations/validations';

import type { Aircraft, ApiPaginatedGetParams } from 'types';
import type { ZodIssue } from 'zod';

export type AirCraftQueryParams = ApiPaginatedGetParams & {
  searchText?: string;
  sortBy?: string;
  sortDirection?: string;
};

const required = t('schemas.errors.required');

dayjs.extend(isSameOrBefore);

const isUppercase = (value: string) => value === value.toUpperCase();
const notOnlyWhitespace = (val: string) => val.replace(/\s/g, '').length > 0;
const hasNoSpaces = (val: string) => !/\s/.test(val);
const DATE_DD_MMM_YY_REGEX = /^\d{2}-[A-Z]{3}-\d{2}$/i;

export const aircraftBaseSchema = z.object({
  tailNumber: z.coerce
    .string()
    .min(1, required)
    .max(120, t('schemas.errors.max-characters', { max: 120 }))
    .refine(hasNoExtraSpaces, t('schemas.errors.extra-white-spaces')),
  shipNumber: z.coerce
    .string()
    .min(1, required)
    .max(120, t('schemas.errors.max-characters', { max: 120 }))
    .refine(hasNoExtraSpaces, t('schemas.errors.extra-white-spaces')),
  manufacturerDate: z.custom<Date | null>().refine((value) => dayjs(value).isValid(), required),
});

export const aircraftSingleSchema = aircraftBaseSchema.extend({
  fleetTypeId: z.string().min(1, required),
});

export const aircraftBatchSchema = z.object({
  'Tail Number': z
    .string()
    .min(1, required)
    .max(120, t('schemas.errors.max-characters', { max: 120 }))
    .refine(notOnlyWhitespace, t('schemas.errors.no-spaces-allowed'))
    .refine(hasNoSpaces, t('schemas.errors.no-spaces-allowed'))
    .refine(isUppercase, {
      message: t('schemas.errors.must-be-uppercase'),
    }),
  'Ship Number': z
    .string()
    .min(1, required)
    .max(120, { message: t('schemas.errors.max-characters', { max: 120 }) })
    .refine(notOnlyWhitespace, t('schemas.errors.no-spaces-allowed'))
    .refine(hasNoSpaces, t('schemas.errors.no-spaces-allowed'))
    .refine(isUppercase, {
      message: t('schemas.errors.must-be-uppercase'),
    }),
  'Fleet Type Name': z
    .string()
    .min(1, required)
    .max(120, t('schemas.errors.max-characters', { max: 120 }))
    .refine(hasNoExtraSpaces, t('schemas.errors.extra-white-spaces'))
    .refine(isUppercase, {
      message: t('schemas.errors.must-be-uppercase'),
    }),
  'Aircraft Manufacturer Date': z
    .string({
      required_error: t('schemas.errors.required'),
      invalid_type_error: t('schemas.errors.invalid-date'),
    })
    .nonempty(t('schemas.errors.required'))
    .refine((val) => DATE_DD_MMM_YY_REGEX.test(val), {
      message: t('schemas.errors.invalid-date'),
    })
    .refine((val) => dayjs(val, 'DD-MMM-YY', true).isValid(), {
      message: t('schemas.errors.invalid-date'),
    }),
});

export type AircraftSingleSchema = z.infer<typeof aircraftSingleSchema>;
export type AircraftBatchSchema = z.infer<typeof aircraftBatchSchema>;

export type AircraftBatchFileError = AircraftBatchSchema & {
  issues: ZodIssue[];
  rowNum: number;
};

export type AircraftFormState = {
  isNew: boolean;
  selectedAircraft: Aircraft;
  values: AircraftSingleSchema;
};
