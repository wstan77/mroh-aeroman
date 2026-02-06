import { t } from 'i18next';
import { z } from 'zod';

import UploadBatchCell from 'components/upload-batch/upload-batch-cell';

import type {
  CreateEventsSchema,
  CreateEventsSchemaBatchFileError,
  UpdateEventsSchema,
  UpdateEventsSchemaBatchFileError,
} from './create-or-update-events-types';
import type { ColumnDef } from '@tanstack/react-table';
import type { ParseExcelFileRow } from 'utils';

const MAX_AMOUNT = Number.MAX_SAFE_INTEGER;
const requiredMessage = t('schemas.errors.required');
const maxLengthMessage = (maxValue: number) => t('schemas.errors.max-characters', { max: maxValue });
const notNegativeMessage = t('schemas.errors.not-negative');

export function eventsSchema(revisionId: string) {
  return z.object({
    'Revision Code': z
      .string()
      .min(1, { message: requiredMessage })
      .refine((val) => /^\d+$/.test(val), {
        message: t('schemas.errors.should-be-numeric'),
      })
      .refine((val) => val.length === 6, {
        message: t('schemas.errors.revision-code-limit', { max: 6 }),
      })
      .refine((val) => `${val}` === `${revisionId}`, {
        message: t('schemas.errors.revision-code-mismatch'),
      }),
    'Original Customer Code': z.string().max(120, maxLengthMessage(120)).min(1, requiredMessage),
    'Original Tail Number': z.string().max(120, maxLengthMessage(120)).min(1, requiredMessage),
    'Original Check Type': z.string().max(120, maxLengthMessage(120)).min(1, requiredMessage),
    'Original Date In': z.string().regex(/^\d{2}-[A-Z]{3}-\d{2}$/),
    'Original Date Out': z.string().regex(/^\d{2}-[A-Z]{3}-\d{2}$/),
    'Line Name': z.string().max(50, maxLengthMessage(50)).min(1, requiredMessage),
    'Customer Line': z.string().max(50, maxLengthMessage(50)).min(1, requiredMessage),
    'Customer Code': z.string().max(120, maxLengthMessage(120)).min(1, requiredMessage),
    'Check Type': z.string().max(120, maxLengthMessage(120)).min(1, requiredMessage),
    'Additional Information': z.string().max(120, maxLengthMessage(120)).min(1, requiredMessage),
    'Tail Number': z.string().max(120, maxLengthMessage(120)).min(1, requiredMessage),
    'Date In': z.string().regex(/^\d{2}-[A-Z]{3}-\d{2}$/),
    'Date In (new)': z.string().regex(/^\d{2}-[A-Z]{3}-\d{2}$/),
    TAT: z.number({ coerce: true }).max(MAX_AMOUNT, maxLengthMessage(5)).min(0, notNegativeMessage),
    'Work Order': z.string().max(120, maxLengthMessage(120)).min(1, requiredMessage),
    Probability: z
      .union([z.string(), z.number(), z.null()])
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue >= 0;
        },
        { message: t('schemas.errors.not-negative') },
      )
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue <= 999.999999;
        },
        { message: maxLengthMessage(999.999999) },
      )
      .refine((value) => value !== null && value !== undefined && value !== '', {
        message: requiredMessage,
      }),
    'BLHs Airframe': z
      .union([z.string(), z.number(), z.null()])
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue >= 0;
        },
        { message: notNegativeMessage },
      )
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue <= MAX_AMOUNT;
        },
        { message: t('schemas.errors.max-value', { max: MAX_AMOUNT }) },
      )
      .refine((value) => value !== null && value !== undefined && value !== '', {
        message: requiredMessage,
      }),
    'BLHs Backshop': z
      .union([z.string(), z.number(), z.null()])
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue >= 0;
        },
        { message: notNegativeMessage },
      )
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue <= MAX_AMOUNT;
        },
        { message: t('schemas.errors.max-value', { max: MAX_AMOUNT }) },
      )
      .refine((value) => value !== null && value !== undefined && value !== '', {
        message: requiredMessage,
      }),
    'BLHs Engineering': z
      .union([z.string(), z.number(), z.null()])
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue >= 0;
        },
        { message: notNegativeMessage },
      )
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue <= MAX_AMOUNT;
        },
        { message: t('schemas.errors.max-value', { max: MAX_AMOUNT }) },
      )
      .refine((value) => value !== null && value !== undefined && value !== '', {
        message: requiredMessage,
      }),
    'BLHs Interior': z
      .union([z.string(), z.number(), z.null()])
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue >= 0;
        },
        { message: notNegativeMessage },
      )
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue <= MAX_AMOUNT;
        },
        { message: t('schemas.errors.max-value', { max: MAX_AMOUNT }) },
      )
      .refine((value) => value !== null && value !== undefined && value !== '', {
        message: requiredMessage,
      }),
    'BLHs NDT': z
      .union([z.string(), z.number(), z.null()])
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue >= 0;
        },
        { message: notNegativeMessage },
      )
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue <= MAX_AMOUNT;
        },
        { message: t('schemas.errors.max-value', { max: MAX_AMOUNT }) },
      )
      .refine((value) => value !== null && value !== undefined && value !== '', {
        message: requiredMessage,
      }),
    'BLHs Components': z
      .union([z.string(), z.number(), z.null()])
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue >= 0;
        },
        { message: notNegativeMessage },
      )
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue <= MAX_AMOUNT;
        },
        { message: t('schemas.errors.max-value', { max: MAX_AMOUNT }) },
      )
      .refine((value) => value !== null && value !== undefined && value !== '', {
        message: requiredMessage,
      }),
    'BLHs Paint': z
      .union([z.string(), z.number(), z.null()])
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue >= 0;
        },
        { message: notNegativeMessage },
      )
      .refine(
        (value) => {
          const parsedValue = Number(value);

          return !Number.isNaN(parsedValue) && parsedValue <= MAX_AMOUNT;
        },
        { message: t('schemas.errors.max-value', { max: MAX_AMOUNT }) },
      )
      .refine((value) => value !== null && value !== undefined && value !== '', {
        message: requiredMessage,
      }),
    'Airframe Material Rate': z.number({ coerce: true }).max(MAX_AMOUNT, maxLengthMessage(5)).min(0, notNegativeMessage),
    'Backshop Material Rate': z.number({ coerce: true }).max(MAX_AMOUNT, maxLengthMessage(5)).min(0, notNegativeMessage),
    'Component Material Rate': z.number({ coerce: true }).max(MAX_AMOUNT, maxLengthMessage(5)).min(0, notNegativeMessage),
    'Miscellaneous Rate': z.number({ coerce: true }).max(MAX_AMOUNT, maxLengthMessage(5)).min(0, notNegativeMessage),
    'BE% (Billing Efficiency)': z
      .number({ coerce: true })
      .max(MAX_AMOUNT, maxLengthMessage(999.999999))
      .min(0, notNegativeMessage),
  });
}

export function updateEventSchema(revisionId: string) {
  return eventsSchema(revisionId).omit({
    'Date In': true,
  });
}

export function createEventsSchema(revisionId: string) {
  return eventsSchema(revisionId).omit({
    'Date In (new)': true,
    'Original Customer Code': true,
    'Original Tail Number': true,
    'Original Check Type': true,
    'Original Date In': true,
    'Original Date Out': true,
  });
}

export const uploadErrorsColumnsForCreateEvents: ColumnDef<
  ParseExcelFileRow<CreateEventsSchema & CreateEventsSchemaBatchFileError>
>[] = [
  {
    id: 'rowNumber',
    header: 'Row',
    accessorFn: (row) => row.rowNum,
    meta: {
      className: 'w-2 [&_div]:justify-center',
    },
  },
  {
    id: 'Revision Code',
    header: 'Revision Code',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Revision Code'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Line Name',
    header: 'Line Name',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Line Name'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Customer Line',
    header: 'Customer Line',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Customer Line'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Customer Code',
    header: 'Customer Code',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Customer Code'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Check Type',
    header: 'Check Type',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Check Type'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Additional Information',
    header: 'Additional Information',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Additional Information'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Date In',
    header: 'Date In',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Date In'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'TAT',
    header: 'TAT',
    cell: UploadBatchCell,
    accessorFn: (row) => row.TAT,
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Work Order',
    header: 'Work Order',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Work Order'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Probability',
    header: 'Probability',
    cell: UploadBatchCell,
    accessorFn: (row) => row.Probability,
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'BLHs Airframe',
    header: 'Billing HLs Airframe',
    cell: UploadBatchCell,
    accessorFn: (row) => row['BLHs Airframe'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'BLHs Backshop',
    header: 'Billing HLs Backshop',
    cell: UploadBatchCell,
    accessorFn: (row) => row['BLHs Backshop'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'BLHs Engineering',
    header: 'Billing HLs Engineering',
    cell: UploadBatchCell,
    accessorFn: (row) => row['BLHs Engineering'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'BLHs Interiors',
    header: 'Billing HLs Interior',
    cell: UploadBatchCell,
    accessorFn: (row) => row['BLHs Interior'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'BLHs NDT',
    header: 'Billing HLs NDT',
    cell: UploadBatchCell,
    accessorFn: (row) => row['BLHs NDT'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'BLHs Components',
    header: 'Billing HLs Components',
    cell: UploadBatchCell,
    accessorFn: (row) => row['BLHs Components'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'BLHs Paint',
    header: 'Billing HLs Paint',
    cell: UploadBatchCell,
    accessorFn: (row) => row['BLHs Paint'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Airframe Material Rate',
    header: 'Airframe Material Rate',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Airframe Material Rate'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Backshop Material Rate',
    header: 'Backshop Material Rate',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Backshop Material Rate'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Component Material Rate',
    header: 'Component Material Rate',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Component Material Rate'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Miscellaneous Rate',
    header: 'Miscellaneous Rate',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Miscellaneous Rate'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Billing Efficiency',
    header: 'Billing Efficiency',
    cell: UploadBatchCell,
    accessorFn: (row) => row['BE% (Billing Efficiency)'],
    meta: {
      className: 'w-11 ',
    },
  },
];

export const uploadErrorsColumnsForUpdateEvents: ColumnDef<
  ParseExcelFileRow<UpdateEventsSchema & UpdateEventsSchemaBatchFileError>
>[] = [
  {
    id: 'rowNumber',
    header: 'Row',
    accessorFn: (row) => row.rowNum,
    meta: {
      className: 'w-2 [&_div]:justify-center',
    },
  },
  {
    id: 'Revision Code',
    header: 'Revision Code',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Revision Code'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Original Customer Code',
    header: 'Original Customer Code',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Original Customer Code'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Original Tail Number',
    header: 'Original Tail Number',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Original Tail Number'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Original Check Type',
    header: 'Original Check Type',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Original Check Type'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Original Date In',
    header: 'Original Date In',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Original Date In'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Original Date Out',
    header: 'Original Date Out',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Original Date Out'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Line name',
    header: 'Line Name',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Line Name'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Customer Line',
    header: 'Customer Line',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Customer Line'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Customer Code',
    header: 'Customer Code',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Customer Code'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Check Type',
    header: 'Check Type',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Check Type'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Additional information',
    header: 'Additional Information',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Additional Information'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Date In (new)',
    header: 'Date In',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Date In (new)'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'TAT',
    header: 'TAT',
    cell: UploadBatchCell,
    accessorFn: (row) => row.TAT,
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Work Order',
    header: 'Work Order',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Work Order'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Probability',
    header: 'Probability',
    cell: UploadBatchCell,
    accessorFn: (row) => row.Probability,
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'BLHs Airframe',
    header: 'Billing HLs Airframe',
    cell: UploadBatchCell,
    accessorFn: (row) => row['BLHs Airframe'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'BLHs Backshop',
    header: 'Billing HLs Backshop',
    cell: UploadBatchCell,
    accessorFn: (row) => row['BLHs Backshop'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'BLHs Engineering',
    header: 'Billing HLs Engineering',
    cell: UploadBatchCell,
    accessorFn: (row) => row['BLHs Engineering'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'BLHs Interior',
    header: 'Billing HLs Interior',
    cell: UploadBatchCell,
    accessorFn: (row) => row['BLHs Interior'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'BLHs NDT',
    header: 'Billing HLs NDT',
    cell: UploadBatchCell,
    accessorFn: (row) => row['BLHs NDT'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'BLHs Components',
    header: 'Billing HLs Components',
    cell: UploadBatchCell,
    accessorFn: (row) => row['BLHs Components'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'BLHs Paint',
    header: 'Billing HLs Paint',
    cell: UploadBatchCell,
    accessorFn: (row) => row['BLHs Paint'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Airframe Material Rate',
    header: 'Airframe Material Rate',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Airframe Material Rate'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Backshop Material Rate',
    header: 'Backshop Material Rate',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Backshop Material Rate'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Component Material Rate',
    header: 'Component Material Rate',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Component Material Rate'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Miscellaneous Rate',
    header: 'Miscellaneous Rate',
    cell: UploadBatchCell,
    accessorFn: (row) => row['Miscellaneous Rate'],
    meta: {
      className: 'w-11 ',
    },
  },
  {
    id: 'Billing Efficiency',
    header: 'Billing Efficiency',
    cell: UploadBatchCell,
    accessorFn: (row) => row['BE% (Billing Efficiency)'],
    meta: {
      className: 'w-11 ',
    },
  },
];
