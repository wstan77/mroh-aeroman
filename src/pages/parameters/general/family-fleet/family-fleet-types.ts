import { t } from 'i18next';
import { z } from 'zod';

import { hasNoExtraSpaces } from 'utils';

import type { CustomerForFamilyFleet } from 'types';

export const schema = z.object({
  aircraftManufacturer: z
    .string()
    .min(1, t('schemas.errors.required'))
    .max(120, { message: t('schemas.errors.max-characters', { max: 120 }) })
    .refine(hasNoExtraSpaces, {
      message: t('schemas.errors.extra-white-spaces'),
    }),
  familyFleetName: z
    .string()
    .min(1, t('schemas.errors.required'))
    .max(120, { message: t('schemas.errors.max-characters', { max: 120 }) }),
  bodyType: z.string().min(1, t('schemas.errors.required')),
});

type FamilyFleetValues = Partial<CustomerForFamilyFleet>;

export type FamilyFleetFormState =
  | {
      isNew: true;
      selectedFamilyFleetId: undefined;
      values: FamilyFleetValues;
    }
  | {
      isNew: false;
      selectedFamilyFleetId: string;
      values: FamilyFleetValues;
    };

export enum FamilyFleetBodyType {
  'NARROW BODY' = 'Narrow Body',
  'WIDE BODY' = 'Wide Body',
}

export type FamilyFleetDeleteResponse = {
  deletedFamilyFleetsIds: string[];
  status: 'SUCCESS' | 'FAILED';
  totalDeleted: number;
};
