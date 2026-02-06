import { t } from 'i18next';
import { z } from 'zod';

import { hasNoExtraSpaces } from 'utils';

import type { ApiPaginatedGetParams, Holiday } from 'types';

export type HolidayQueryParams = ApiPaginatedGetParams & {
  searchText?: string;
  searchDate?: string;
  sortBy?: string;
  sortDirection?: string;
};

const requiredMessage = t('schemas.errors.required');

export const holidaySchema = z.object({
  customerId: z.string().min(1, { message: requiredMessage }),
  holidayName: z
    .string()
    .min(1, { message: requiredMessage })
    .max(50, { message: t('schemas.errors.max-characters', { max: 50 }) })
    .refine(hasNoExtraSpaces, {
      message: t('schemas.errors.extra-white-spaces'),
    }),
  active: z.string().min(1, { message: requiredMessage }),
  dailyWorkAllocation: z
    .preprocess(
      (val) => {
        if (typeof val === 'string') {
          if (/^0\d+$/.test(val)) {
            return Number.NaN;
          }

          return Number(val);
        }

        return val;
      },
      z
        .number({
          invalid_type_error: t('schemas.errors.invalid-number'),
          required_error: requiredMessage,
        })
        .min(0, { message: t('schemas.errors.min-value', { min: 0 }) })
        .max(100, { message: t('schemas.errors.max-value', { max: 100 }) }),
    )
    .optional(),
  dates: z.array(z.date()).min(1, { message: requiredMessage }),
});

export const holidayEditSchema = z.object({
  customerId: z.string().min(1, { message: requiredMessage }),
  holidayName: z
    .string()
    .min(1, { message: requiredMessage })
    .max(50, { message: t('schemas.errors.max-characters', { max: 50 }) })
    .refine(hasNoExtraSpaces, {
      message: t('schemas.errors.extra-white-spaces'),
    }),
  active: z.string().min(1, { message: requiredMessage }),
  dailyWorkAllocation: z
    .preprocess(
      (val) => {
        if (typeof val === 'string') {
          if (/^0\d+$/.test(val)) {
            return Number.NaN;
          }

          return Number(val);
        }

        return val;
      },
      z
        .number({
          invalid_type_error: t('schemas.errors.invalid-number'),
          required_error: requiredMessage,
        })
        .min(0, { message: t('schemas.errors.min-value', { min: 0 }) })
        .max(100, { message: t('schemas.errors.max-value', { max: 100 }) }),
    )
    .optional(),

  date: z.union([z.date(), z.null()]).refine((val) => val !== null, { message: requiredMessage }),
});

export type HolidaySchema = z.infer<typeof holidaySchema>;
export type HolidayEditSchema = z.infer<typeof holidayEditSchema>;

export type HolidayFormState =
  | {
      isNew: true;
      selectedHoliday: undefined;
      values: HolidaySchema;
    }
  | {
      isNew: false;
      selectedHoliday: Holiday;
      values: HolidayEditSchema;
    };
