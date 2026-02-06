import { t } from 'i18next';
import { z } from 'zod';

import { hasNoExtraSpaces, maxAllowedDecimalDigits, maxAllowedIntergerDigits } from 'utils';

import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { Rate, Revision, UseState } from 'types';

const requiredMessage = t('schemas.errors.required');
const maxDecimalValuesError = t('schemas.errors.max-decimal', { max: 5 });
const maxIntegerValuesError = t('schemas.errors.max-integer', { max: 10 });

export const rateSchema = z
  .object({
    level: z.string().min(1, requiredMessage),
    customerId: z.string().min(1, requiredMessage),
    year: z
      .union([z.date(), z.null()])
      .refine((date) => date !== null && date instanceof Date && !Number.isNaN(date.getTime()), {
        message: requiredMessage,
      }),
    opcoId: z.string().or(z.literal('')),
    checkTypeId: z.string().or(z.literal('')),
    fleetTypeId: z.string(),
    airframeRate: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    backshopRate: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    engineeringRate: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    interiorsRate: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    ndtRate: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    componentsRate: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    paintRate: z
      .string()
      .or(z.literal(''))
      .refine((value) => (value === '' ? true : maxAllowedIntergerDigits(value, 10)), maxIntegerValuesError)
      .refine((value) => (value === '' ? true : maxAllowedDecimalDigits(value, 5)), maxDecimalValuesError),
    comments: z
      .string()
      .min(1, requiredMessage)
      .max(120, { message: t('schemas.errors.max-characters', { max: 120 }) })
      .refine(hasNoExtraSpaces, {
        message: t('schemas.errors.extra-white-spaces'),
      }),
  })
  .superRefine((data, ctx) => {
    if (data.level === '2' && !data.fleetTypeId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: requiredMessage,
        path: ['fleetTypeId'],
      });
    }

    if (data.level === '3' && !data.checkTypeId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: requiredMessage,
        path: ['checkTypeId'],
      });
    }

    const hasAnyRate = [
      data.airframeRate,
      data.backshopRate,
      data.engineeringRate,
      data.interiorsRate,
      data.ndtRate,
      data.componentsRate,
      data.paintRate,
    ].some((rate) => rate && rate.trim() !== '');

    if (!hasAnyRate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t('schemas.errors.at-least-one-rate-must-have-a-value'),
        path: ['airframeRate'],
      });
    }
  });

export type RateSchema = z.infer<typeof rateSchema>;

export type RateFormState = {
  isNew: boolean;
  selected: Rate;
  values: RateSchema;
  revisionId: string;
};

export type RatesModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: RateFormState;
  opcoId: string;
};

export type RatesSubmitProps = ModalOnOkProps & {
  replace?: boolean;
};

export type RateProps = {
  revision?: Revision;
};
