import { t } from 'i18next';
import { z } from 'zod';

import { hasNoExtraSpaces } from 'utils';

import type { ApiPaginatedGetParams } from 'types';

export type TypeOfRevisionQueryParams = ApiPaginatedGetParams & {
  searchText?: string;
};

export const typeOfRevisionSchema = z.object({
  revisionName: z
    .string()
    .min(1, t('schemas.errors.required'))
    .max(120, { message: t('schemas.errors.max-characters', { max: 120 }) })
    .refine(hasNoExtraSpaces, {
      message: t('schemas.errors.extra-white-spaces'),
    }),
  description: z
    .string()
    .min(1, t('schemas.errors.required'))
    .max(120, { message: t('schemas.errors.max-characters', { max: 120 }) })
    .refine(hasNoExtraSpaces, {
      message: t('schemas.errors.extra-white-spaces'),
    }),
});
export type TypeOfRevisionSchema = z.infer<typeof typeOfRevisionSchema>;
export type TypeOfRevisionParametersFormState =
  | {
      isNew: true;
      selectedTypeOfRevisionId: undefined;
      values: TypeOfRevisionSchema;
    }
  | {
      isNew: false;
      selectedTypeOfRevisionId: string;
      values: TypeOfRevisionSchema;
    };
