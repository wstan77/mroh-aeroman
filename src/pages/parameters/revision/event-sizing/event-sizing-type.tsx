import { t } from 'i18next';
import { z } from 'zod';

import { hasCapitalizedFirstLetter, hasNoExtraSpaces, hasNoSpaces } from 'utils';

import type { EventSizingParameters } from 'types';
import type { ZodIssue } from 'zod';

const isRequiredMessage = t('schemas.errors.required');
const isUppercase = (value: string) => value === value.toUpperCase();

export const eventSizingSchema = z.object({
  hangarName: z
    .string()
    .min(1, { message: isRequiredMessage })
    .refine(hasNoExtraSpaces, {
      message: t('schemas.errors.extra-white-spaces'),
    }),
  fleetTypeName: z
    .string()
    .min(1, { message: isRequiredMessage })
    .refine(hasNoExtraSpaces, {
      message: t('schemas.errors.extra-white-spaces'),
    }),
  fleetTypeSize: z
    .string()
    .min(1, { message: isRequiredMessage })
    .refine((val) => !Number.isNaN(Number(val)), { message: t('schemas.errors.value-must-be-a-number') })
    .refine(
      (val) => {
        const numberVal = Number(val);

        return numberVal >= 1 && numberVal <= 4.5;
      },
      { message: t('schemas.errors.invalid-range-number', { max: 4.5, min: 1 }) },
    )
    .refine(
      (val) => {
        const numberVal = Number(val);
        const decimalPart = numberVal % 1;

        return decimalPart === 0 || decimalPart === 0.5;
      },
      { message: t('schemas.errors.invalid-decimal-part', { max: 0.5, min: 0 }) },
    ),
});

export function eventSizingBatchSchema(revisionId: string) {
  return z.object({
    'Revision Code': z
      .string()
      .min(1, { message: isRequiredMessage })

      .refine((val) => /^\d+$/.test(val), {
        message: t('schemas.errors.should-be-numeric'),
      })
      .refine((val) => val.length === 6, {
        message: t('schemas.errors.revision-code-limit', { max: 6 }),
      })
      .refine((val) => `${val}` === `${revisionId}`, {
        message: t('schemas.errors.revision-code-mismatch'),
      }),
    'Hangar Name': z
      .string()
      .min(1, { message: isRequiredMessage })
      .max(50, { message: t('schemas.errors.max-characters', { max: 50 }) })
      .refine(hasCapitalizedFirstLetter, t('schemas.errors.first-capital-letter'))
      .refine(hasNoSpaces, t('schemas.errors.no-spaces-allowed'))
      .refine(hasNoExtraSpaces, {
        message: t('schemas.errors.extra-white-spaces'),
      }),
    'Fleet Type Name': z
      .string()
      .min(1, { message: isRequiredMessage })
      .max(120, { message: t('schemas.errors.max-characters', { max: 120 }) })
      .refine(hasCapitalizedFirstLetter, t('schemas.errors.first-capital-letter'))
      .refine(hasNoSpaces, t('schemas.errors.no-spaces-allowed'))
      .refine(hasNoExtraSpaces, {
        message: t('schemas.errors.extra-white-spaces'),
      })
      .refine(isUppercase, {
        message: t('schemas.errors.must-be-uppercase'),
      }),
    'Size (Lines)': z
      .string()
      .min(1, { message: isRequiredMessage })
      .refine((val) => !Number.isNaN(Number(val)), { message: t('schemas.errors.value-must-be-a-number') })
      .refine(
        (val) => {
          const numberVal = Number(val);

          return numberVal >= 1 && numberVal <= 4.5;
        },
        { message: t('schemas.errors.invalid-range-number', { max: 4.5, min: 1 }) },
      )
      .refine(
        (val) => {
          const numberVal = Number(val);
          const decimalPart = numberVal % 1;

          return decimalPart === 0 || decimalPart === 0.5;
        },
        { message: t('schemas.errors.invalid-decimal-part', { max: 0.5, min: 0 }) },
      ),
  });
}

export type EventSizingSchema = z.infer<typeof eventSizingSchema>;
export type EventSizingBatchSchema = z.infer<ReturnType<typeof eventSizingBatchSchema>>;

export type EventSizingFileError = EventSizingBatchSchema & {
  issues: ZodIssue[];
  rowNum: number;
};

export type EventSizingFormState = {
  isNew: boolean;
  selectedEvent: EventSizingParameters;
  values: EventSizingSchema;
};
