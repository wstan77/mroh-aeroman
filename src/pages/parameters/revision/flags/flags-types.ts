import { t } from 'i18next';
import { z } from 'zod';

import type { ApiPaginatedGetParams, Flag } from 'types';

export type FlagsQueryParams = ApiPaginatedGetParams & {
  searchText?: string;
  sortBy?: string;
  sortDirection?: string;
};

export const flagsSchema = z.object({
  flagOrder: z
    .string()
    .min(1, { message: t('schemas.errors.required') })
    .refine((value) => /^\d+$/.test(value), { message: t('schemas.errors.value-must-be-a-number') })
    .refine((value) => Number(value) > 0, { message: t('schemas.errors.value-must-be-greater-or-equal-than', { min: 1 }) }),
  flagName: z
    .string()
    .min(1, { message: t('schemas.errors.required') })
    .max(50, { message: t('schemas.errors.max-characters', { max: 50 }) }),
  description: z
    .string()
    .min(1, { message: t('schemas.errors.required') })
    .max(50, { message: t('schemas.errors.max-characters', { max: 50 }) })
    .refine((value) => !/\s{2,}/.test(value), { message: t('schemas.errors.extra-white-spaces') }),

  flagStatus: z.string().min(1, { message: t('schemas.errors.required') }),
  icon: z.string().min(1, { message: t('schemas.errors.required') }),
});

export type FlagSchema = z.infer<typeof flagsSchema>;

export type FlagsFormState =
  | {
      isNew: true;
      selectedFlag: undefined;
      values: FlagSchema;
    }
  | {
      isNew: false;
      selectedFlag: Flag;
      values: FlagSchema;
    };
