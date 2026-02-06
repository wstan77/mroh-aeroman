import { t } from 'i18next';
import { z } from 'zod';

import { hasNoExtraSpaces } from 'utils';

import type { Hangar } from 'types/api';

const requiredErrorMessage = t('schemas.errors.required');

export const hangarSchema = z.object({
  hangarCode: z
    .string()
    .min(1, requiredErrorMessage)
    .max(30, { message: t('schemas.errors.max-characters', { max: 30 }) })
    .refine(hasNoExtraSpaces, {
      message: t('schemas.errors.extra-white-spaces'),
    }),
  hangarName: z
    .string()
    .min(1, requiredErrorMessage)
    .max(50, { message: t('schemas.errors.max-characters', { max: 50 }) })
    .refine(hasNoExtraSpaces, {
      message: t('schemas.errors.extra-white-spaces'),
    }),
  order: z
    .string()
    .min(1, { message: t('schemas.errors.required') })
    .refine((value) => /^\d+$/.test(value), { message: t('schemas.errors.value-must-be-a-number') })
    .refine((value) => Number(value) > 0, { message: t('schemas.errors.value-must-be-greater-or-equal-than', { min: 1 }) })
    .refine((value) => Number(value) <= 500, { message: t('schemas.errors.value-must-be-less-or-equal-than', { max: 500 }) }),
  active: z.string().min(1, requiredErrorMessage),
  overflow: z.string().min(1, requiredErrorMessage),
  color: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z
      .string()
      .min(7, { message: t('schemas.errors.invalid-hex-code') })
      .max(7, { message: t('schemas.errors.invalid-hex-code') })
      .optional(),
  ),
  familyFleetIds: z.array(z.object({ name: z.string(), value: z.string() })).optional(),
});
export type HangarSchema = z.infer<typeof hangarSchema>;

export type HangarFormState =
  | {
      isNew: true;
      selectedHangar: undefined;
      values: HangarSchema;
    }
  | {
      isNew: false;
      selectedHangar: Hangar;
      values: HangarSchema;
    };

export type HangarDeleteResponse = {
  error: string;
  message: string;
  statusCode: 0;
  details: string[];
};
