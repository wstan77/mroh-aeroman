import { t } from 'i18next';
import { z } from 'zod';

import { hasNoExtraSpaces, maxAllowedDecimalDigits, maxAllowedIntergerDigits } from 'utils';

import type { ModalOnOkProps } from 'components/modal';
import type { UseState } from 'types';
import type { RevenueOptionsParameter, Revision } from 'types/api';

const required = t('schemas.errors.required');
const maxIntegerValuesError = t('schemas.errors.max-integer', { max: 10 });
const maxDecimalValuesError = t('schemas.errors.max-decimal', { max: 5 });

export const materialsSchema = z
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
    backshopValue: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    backshopBillableLaborHours: z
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

export type MaterialsSchema = z.infer<typeof materialsSchema>;

export type MaterialsFormState = {
  isNew: boolean;
  selected: RevenueOptionsParameter;
  values: MaterialsSchema;
  revisionId: string;
};

export type MaterialsModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: MaterialsFormState;
  revision?: Revision;
};

export type MaterialsSubmitProps = ModalOnOkProps & {
  replace?: boolean;
};

export type MaterialsProps = {
  revision?: Revision;
};
