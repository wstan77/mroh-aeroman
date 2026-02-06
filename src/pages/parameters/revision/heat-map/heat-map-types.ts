import { t } from 'i18next';
import { z } from 'zod';

import type { ApiPaginatedGetParams, HeatMap } from 'types/api';

export type HeatMapQueryParams = ApiPaginatedGetParams & {
  searchText?: string;
  sortBy?: string;
  sortDirection?: string;
};

export const heatMapSchema = z.object({
  maximumCapacity: z
    .number({ coerce: true })
    .nullish()
    .refine((value) => value, { message: t('schemas.errors.required') })
    .refine((value) => value && value.toString()?.length <= 8, { message: t('schemas.errors.max-characters', { max: 8 }) }),

  monthYear: z
    .date()
    .nullish()
    .refine((value) => value, { message: t('schemas.errors.required') }),
});

export type HeatMapSchema = z.infer<typeof heatMapSchema>;

export type HeatMapFormState =
  | {
      isNew: true;
      selectedHeatMap: undefined;
      values: HeatMapSchema;
    }
  | {
      isNew: false;
      selectedHeatMap: HeatMap;
      values: HeatMapSchema;
    };
