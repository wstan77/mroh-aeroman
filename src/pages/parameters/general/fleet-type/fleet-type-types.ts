import { t } from 'i18next';
import { z } from 'zod';

import { hasNoExtraSpaces } from 'utils';

import type { CustomerForFleetType, CustomerForFleetTypeForm } from 'types';

export const schema = z.object({
  familyFleetName: z.string().min(1, t('schemas.errors.required')),
  fleetTypeName: z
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

export type PatternOption = { id: string; name: string; value: string; imageUrl: string };

export type FleetTyperParametersFormState =
  | {
      isNew: true;
      selectedFleetType: undefined;
      patternOptions: PatternOption[];
      values: CustomerForFleetTypeForm;
    }
  | {
      isNew: false;
      selectedFleetType: CustomerForFleetType;
      patternOptions: PatternOption[];
      values: CustomerForFleetTypeForm;
    };

export type FleetTypeDeleteResponse = {
  deletedFleetTypes: Array<string>;
  status: 'SUCCESS' | 'FAILED';
  totalDeleted: number;
};
