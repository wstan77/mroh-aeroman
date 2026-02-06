import { t } from 'i18next';
import { z } from 'zod';

import { hasNoExtraSpaces, maxAllowedDecimalDigits, maxAllowedIntergerDigits } from 'utils';

import type { ModalOnOkProps } from 'components/modal';
import type { UseState } from 'types';
import type { RevenueOptionsParameter, Revision } from 'types/api';

const required = t('schemas.errors.required');
const maxIntegerValuesError = t('schemas.errors.max-integer', { max: 10 });
const maxDecimalValuesError = t('schemas.errors.max-decimal', { max: 5 });

export const miscellaneousSchema = z
  .object({
    customerId: z.string().min(1, required),
    aircraftId: z.string().min(1, required),
    checkTypeId: z.string().min(1, required),
    lineId: z.string().min(1, required),
    workOrder: z
      .string()
      .min(1, required)
      .max(120, t('schemas.errors.max-characters', { max: 120 }))
      .refine(hasNoExtraSpaces, {
        message: t('schemas.errors.extra-white-spaces'),
      }),
    customerLine: z
      .string()
      .min(1, required)
      .max(50, t('schemas.errors.max-characters', { max: 50 }))
      .refine(hasNoExtraSpaces, {
        message: t('schemas.errors.extra-white-spaces'),
      }),
    isAssociatedToEvent: z.boolean(),
    dateIn: z.array(z.nullable(z.date())).optional(),
    registrationDate: z.date({ message: required }),
    comment: z
      .string()
      .min(1, required)
      .max(120, t('schemas.errors.max-characters', { max: 120 }))
      .refine(hasNoExtraSpaces, {
        message: t('schemas.errors.extra-white-spaces'),
      }),
    airframeValue: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    airframeBillableLaborHours: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    miscellaneousValue: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
  })
  .refine(
    (data) => {
      return [data.airframeValue, data.airframeBillableLaborHours, data.miscellaneousValue].some((value) => value !== '');
    },
    {
      message: t('pages.revenue-options.tables.miscellaneous.schemas.at-least-one-rubric-must-be-filled'),
      path: ['airframeBillableLaborHours'],
    },
  );

export type MiscellaneousSchema = z.infer<typeof miscellaneousSchema>;

export type MiscellaneousFormState = {
  isNew: boolean;
  selected: RevenueOptionsParameter;
  values: MiscellaneousSchema;
  revisionId: string;
};

export type MiscellaneousModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: MiscellaneousFormState;
  revision?: Revision;
};

export type MiscellaneousSubmitProps = ModalOnOkProps & {
  replace?: boolean;
};

export type MiscellaneousProps = {
  revision?: Revision;
};
