import { t } from 'i18next';
import { z } from 'zod';

import { hasNoExtraSpaces } from 'utils';

import type { ApiPaginatedGetParams, BlockRestriction } from 'types';

export type BlockRestrictionQueryParams = ApiPaginatedGetParams & {
  searchText?: string;
  sortBy?: string;
  sortDirection?: string;
};

export const blockRestrictionSchema = z
  .object({
    lineId: z.string().min(1, t('schemas.errors.required')),
    initialDate: z
      .union([z.date(), z.null()])
      .refine((date) => date !== null && date instanceof Date && !Number.isNaN(date.getTime()), {
        message: t('schemas.errors.required'),
      }),
    endDate: z
      .union([z.date(), z.null()])
      .refine((date) => date !== null && date instanceof Date && !Number.isNaN(date.getTime()), {
        message: t('schemas.errors.required'),
      }),
    description: z
      .string()
      .min(1, t('schemas.errors.required'))
      .max(120, { message: t('schemas.errors.max-characters', { max: 120 }) })
      .refine(hasNoExtraSpaces, {
        message: t('schemas.errors.extra-white-spaces'),
      }),
  })
  .refine((data) => data.initialDate && data.endDate && data.initialDate < data.endDate, {
    message: t('schemas.errors.end-date-greater'),
    path: ['endDate'],
  });

export type BlockRestrictionSchema = z.infer<typeof blockRestrictionSchema>;

export type BlockRestrictionFormState =
  | {
      isNew: true;
      selectedBlockRestriction: undefined;
      values: BlockRestrictionSchema;
    }
  | {
      isNew: false;
      selectedBlockRestriction: BlockRestriction;
      values: BlockRestrictionSchema;
    };
