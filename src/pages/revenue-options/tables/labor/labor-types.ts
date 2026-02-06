import { t } from 'i18next';
import { z } from 'zod';

import { hasNoExtraSpaces, maxAllowedDecimalDigits, maxAllowedIntergerDigits } from 'utils';

import type { ModalOnOkProps } from 'components/modal';
import type { RevenueOptionsParameter, Revision, UseState } from 'types';

const required = t('schemas.errors.required');
const maxIntegerValuesError = t('schemas.errors.max-integer', { max: 10 });
const maxDecimalValuesError = t('schemas.errors.max-decimal', { max: 5 });

export const laborSchema = z
  .object({
    customerId: z.string().min(1, required),
    checkTypeId: z.string().min(1, required),
    aircraftId: z.string().min(1, required),
    lineId: z.string().min(1, required),
    customerLine: z
      .string()
      .min(1, required)
      .max(50, t('schemas.errors.max-characters', { max: 50 }))
      .refine(hasNoExtraSpaces, {
        message: t('schemas.errors.extra-white-spaces'),
      }),
    workOrder: z
      .string()
      .min(1, required)
      .max(120, t('schemas.errors.max-characters', { max: 120 }))
      .refine(hasNoExtraSpaces, {
        message: t('schemas.errors.extra-white-spaces'),
      }),
    isAssociatedToEvent: z.boolean(),
    dateIn: z.array(z.nullable(z.date())).optional(),
    registrationDate: z.date({ message: required }),
    airframeBillableLaborHours: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    airframeValue: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    backshopBillableLaborHours: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    backshopValue: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    engineeringBillableLaborHours: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    engineeringValue: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    ndtBillableLaborHours: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    ndtValue: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    interiorsBillableLaborHours: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    interiorsValue: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    componentsValue: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    componentsBillableLaborHours: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    paintBillableLaborHours: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    paintValue: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    comment: z
      .string()
      .min(1, required)
      .max(120, t('schemas.errors.max-characters', { max: 120 }))
      .refine(hasNoExtraSpaces, {
        message: t('schemas.errors.extra-white-spaces'),
      }),
  })
  .refine(
    (data) => {
      return [
        data.airframeValue,
        data.airframeBillableLaborHours,
        data.backshopValue,
        data.backshopBillableLaborHours,
        data.componentsValue,
        data.componentsBillableLaborHours,
      ].some((value) => value !== '');
    },
    {
      message: t('pages.revenue-options.tables.material.schemas.at-least-one-rubric-must-be-filled'),
      path: ['airframeBillableLaborHours'],
    },
  );

export type LaborSchema = z.infer<typeof laborSchema>;

export type LaborsFormState = {
  isNew: boolean;
  selected: RevenueOptionsParameter;
  values: LaborSchema;
  revisionId: string;
};

export type LaborsModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: LaborsFormState;
  revision?: Revision;
};

export type LaborSubmitProps = ModalOnOkProps & {
  replace?: boolean;
};
