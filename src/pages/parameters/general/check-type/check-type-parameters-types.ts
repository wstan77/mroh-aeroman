import { t } from 'i18next';
import { z } from 'zod';

import { hasNoExtraSpaces, isValidUUID } from 'utils';

import type { CheckTypeForParameters } from 'types/api/parameters/check-type/check-type';
import type { ZodIssue } from 'zod';

const isUppercase = (value: string) => value === value.toUpperCase();
const notOnlyWhitespace = (val: string) => val.replace(/\s/g, '').length > 0;
const hasNoSpaces = (val: string) => !/\s/.test(val);

export const checkTypeParametersSchema = z.object({
  checkTypeName: z
    .string()
    .min(1, t('schemas.errors.required'))
    .max(120, { message: t('schemas.errors.max-characters', { max: 120 }) })
    .refine(hasNoExtraSpaces, {
      message: t('schemas.errors.extra-white-spaces'),
    }),

  additionalInformation: z
    .string()
    .min(1, t('schemas.errors.required'))
    .max(120, { message: t('schemas.errors.max-characters', { max: 120 }) })
    .refine(hasNoExtraSpaces, {
      message: t('schemas.errors.extra-white-spaces'),
    }),

  patternId: z.string().nullish(),
});

export const checkTypeBatchParametersSchema = z.object({
  'CHECK TYPE NAME': z
    .string()
    .min(1, t('schemas.errors.required'))
    .max(120, { message: t('schemas.errors.max-characters', { max: 120 }) })
    .refine(notOnlyWhitespace, t('schemas.errors.no-spaces-allowed'))
    .refine(hasNoSpaces, t('schemas.errors.no-spaces-allowed'))
    .refine(isUppercase, {
      message: t('schemas.errors.must-be-uppercase'),
    })
    .refine(hasNoExtraSpaces, {
      message: t('schemas.errors.extra-white-spaces'),
    }),

  'ADDITIONAL INFORMATION': z
    .string()
    .min(1, t('schemas.errors.required'))
    .max(120, { message: t('schemas.errors.max-characters', { max: 120 }) })
    .refine(notOnlyWhitespace, t('schemas.errors.no-spaces-allowed'))
    .refine(hasNoSpaces, t('schemas.errors.no-spaces-allowed'))
    .refine(isUppercase, {
      message: t('schemas.errors.must-be-uppercase'),
    })
    .refine(hasNoExtraSpaces, {
      message: t('schemas.errors.extra-white-spaces'),
    }),

  PATTERN: z
    .string()
    .optional()
    .refine(
      (val) => {
        if (val == null || val.trim() === '') {
          return true;
        }

        return isValidUUID(val);
      },
      { message: t('schemas.errors.invalid-uuid') },
    ),
});

export type CheckTypeParametersSchema = z.infer<typeof checkTypeParametersSchema>;
export type CheckTypeBatchSchema = z.infer<typeof checkTypeBatchParametersSchema>;

export type PatternOption = { id: string; name: string; value: string; imageUrl: string };

export type CheckTypeBatchFileError = CheckTypeBatchSchema & {
  issues: ZodIssue[];
  rowNum: number;
};

export type CheckTypeFormState =
  | {
      isNew: true;
      selectedCheckType: undefined;
      patternOptions: PatternOption[];
      values: CheckTypeParametersSchema;
    }
  | {
      isNew: false;
      selectedCheckType: CheckTypeForParameters;
      patternOptions: PatternOption[];
      values: CheckTypeParametersSchema;
    };
