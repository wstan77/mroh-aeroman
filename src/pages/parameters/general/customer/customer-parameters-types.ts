import { t } from 'i18next';
import { z } from 'zod';

import { hasNoExtraSpaces } from 'utils';

import type { CustomerForParameters } from 'types';

export const schema = z.object({
  name: z
    .string()
    .min(1, t('schemas.errors.required'))
    .max(120, { message: t('schemas.errors.max-characters', { max: 120 }) })
    .refine(hasNoExtraSpaces, {
      message: t('schemas.errors.extra-white-spaces'),
    }),
  code: z
    .string()
    .min(1, t('schemas.errors.required'))
    .max(120, { message: t('schemas.errors.max-characters', { max: 120 }) })
    .refine(hasNoExtraSpaces, {
      message: t('schemas.errors.extra-white-spaces'),
    }),
  colorHex: z
    .string()
    .min(1, t('schemas.errors.required'))
    .min(7, { message: t('schemas.errors.invalid-hex-code') })
    .max(7, { message: t('schemas.errors.invalid-hex-code') }),
});

export type Schema = z.infer<typeof schema>;

type CustomerParametersValues = Partial<CustomerForParameters>;

export type CustomerParametersFormState =
  | {
      isNew: true;
      selectedCustomerParametersId: undefined;
      values: CustomerParametersValues;
    }
  | {
      isNew: false;
      selectedCustomerParametersId: string;
      values: CustomerParametersValues;
    };

export type DownloadType = 'EXCEL' | 'CSV';

export enum DownloadTypes {
  EXCEL = 'EXCEL',
  CSV = 'CSV',
}
