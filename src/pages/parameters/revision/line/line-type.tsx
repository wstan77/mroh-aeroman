import { t } from 'i18next';
import { z } from 'zod';

import { hasNoExtraSpaces } from 'utils';

import type { LineForParameters } from 'types';

const isRequiredMessage = t('schemas.errors.required');

export const lineSchema = z.object({
  hangarName: z.string().min(1, { message: isRequiredMessage }),
  lineCode: z
    .string()
    .min(1, { message: isRequiredMessage })
    .max(30, { message: t('schemas.errors.max-characters', { max: 30 }) })
    .refine(hasNoExtraSpaces, {
      message: t('schemas.errors.extra-white-spaces'),
    }),
  lineName: z
    .string()
    .min(1, { message: isRequiredMessage })
    .max(50, { message: t('schemas.errors.max-characters', { max: 50 }) })
    .refine(hasNoExtraSpaces, {
      message: t('schemas.errors.extra-white-spaces'),
    }),
  order: z
    .string()
    .min(1, { message: isRequiredMessage })
    .refine((value) => /^\d+$/.test(value), { message: t('schemas.errors.value-must-be-a-number') })
    .refine((value) => Number(value) > 0, { message: t('schemas.errors.value-must-be-greater-or-equal-than', { min: 1 }) })
    .refine((value) => Number(value) <= 5000, { message: t('schemas.errors.value-must-be-less-or-equal-than', { max: 5000 }) }),
  active: z.string().min(1, { message: isRequiredMessage }),
  color: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z
      .string()
      .min(7, { message: t('schemas.errors.invalid-hex-code') })
      .max(7, { message: t('schemas.errors.invalid-hex-code') })
      .optional(),
  ),
});

export type LineSchema = z.infer<typeof lineSchema>;

export type LineFormState =
  | {
      isNew: true;
      selectedLine: undefined;
      values: LineSchema;
    }
  | {
      isNew: false;
      selectedLine: LineForParameters;
      values: LineSchema;
    };
