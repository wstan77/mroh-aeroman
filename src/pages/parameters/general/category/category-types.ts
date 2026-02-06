import { t } from 'i18next';
import { z } from 'zod';

import { hasNoExtraSpaces } from 'utils';

import type { CategoryParameters, CategoryTypeForm } from 'types';

export const schema = z
  .object({
    categoryName: z
      .string()
      .min(1, t('schemas.errors.required'))
      .max(50, { message: t('schemas.errors.max-characters', { max: 50 }) })
      .refine(hasNoExtraSpaces, {
        message: t('schemas.errors.extra-white-spaces'),
      }),
    initialProbability: z
      .union([z.string(), z.number(), z.null()])
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue >= 0;
        },
        { message: t('schemas.errors.not-negative') },
      )
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue <= 100;
        },
        { message: t('schemas.errors.max-value', { max: 100 }) },
      )
      .refine((value) => value !== null && value !== undefined && value !== '', {
        message: t('schemas.errors.required'),
      }),
    endProbability: z
      .union([z.string(), z.number(), z.null()])
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue >= 0;
        },
        { message: t('schemas.errors.not-negative') },
      )
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue <= 100;
        },
        { message: t('schemas.errors.max-value', { max: 100 }) },
      )
      .refine((value) => value !== null && value !== undefined && value !== '', {
        message: t('schemas.errors.required'),
      }),
  })

  .refine((data) => Number.parseFloat(`${data.endProbability}`) > Number.parseFloat(`${data.initialProbability}`), {
    message: t('schemas.errors.end-greater-than-initial'),
    path: ['endProbability'],
  })
  .refine((data) => Number.parseFloat(`${data.initialProbability}`) < Number.parseFloat(`${data.endProbability}`), {
    message: t('schemas.errors.initial-less-than-end'),
    path: ['initialProbability'],
  });

export type CategoryParametersFormState =
  | {
      isNew: true;
      selectedCategory: undefined;
      values: CategoryTypeForm;
    }
  | {
      isNew: false;
      selectedCategory: CategoryParameters;
      values: CategoryTypeForm;
    };
