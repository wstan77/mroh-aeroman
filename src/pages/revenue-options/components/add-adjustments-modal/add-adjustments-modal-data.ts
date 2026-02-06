import { t } from 'i18next';
import { z } from 'zod';

import type { ColumnDef } from '@tanstack/react-table';
import type { ParseExcelFileRow } from 'utils';
import type { ZodObject } from 'zod';

const requiredMessage = t('schemas.errors.required');
const maxCharactersMessage = t('schemas.errors.max-characters', { max: 120 });

const numberCheck = z
  .string()
  .transform((val) => {
    const temp = val.trim().replace(/[,$]/g, '');

    return Number(temp);
  })
  .refine((val) => !Number.isNaN(val), { message: 'Invalid number format' });

export function makePercentChecks(revCode: string) {
  return z.object({
    'Revision Code': z.string().refine((val) => val === revCode, { message: t('no-match') }),
    Year: z
      .string()
      .regex(/^\d{1,4}$/, t('schemas.errors.value-must-be-a-number'))
      .min(1, requiredMessage),
    Month: z
      .string()
      .transform((val) => Number(val.trim()))
      .refine((val) => !Number.isNaN(val) && val <= 12 && val >= 1, { message: 'Only 1 to 12 months allowed' }),
    'Customer Code': z.string().max(120, maxCharactersMessage).min(1, requiredMessage),
    'Tail Number': z.string().max(120, maxCharactersMessage).min(1, requiredMessage),
    'Check Type': z.string().max(120, maxCharactersMessage).min(1, requiredMessage),
    'Compliance Percentage': numberCheck.refine((val) => val > -10 && val <= 10, {
      message: t('schemas.errors.max-integer-values', {
        max: 1,
      }),
    }),
  });
}

export function makeFileChecks(revCode: string) {
  return z.object({
    'Revision Code': z.string().refine((val) => val === revCode, { message: t('no-match') }),
    'Type of adjustment': z.string().max(120, maxCharactersMessage).min(1, requiredMessage),
    Year: z
      .string()
      .regex(/^\d{1,4}$/, t('schemas.errors.value-must-be-a-number'))
      .min(1, requiredMessage),
    Month: z
      .string()
      .transform((val) => Number(val.trim()))
      .refine((val) => !Number.isNaN(val) && val <= 12 && val >= 1, { message: 'Only 1 to 12 months allowed' }),
    'Customer Code': z.string().max(120, maxCharactersMessage).min(1, requiredMessage),
    'Tail Number': z.string().max(120, maxCharactersMessage).min(1, requiredMessage),
    'Check Type': z.string().max(120, maxCharactersMessage).min(1, requiredMessage),
    'Date in': z.string().regex(/^\d{2}-[A-Z]{3}-\d{2}$/),
    'Date out': z.string().regex(/^\d{2}-[A-Z]{3}-\d{2}$/),
    'BLHs Airframe': numberCheck,
    '$ Airframe': numberCheck,
    'BLHs Interiors': numberCheck,
    '$ Interiors': numberCheck,
    'BLHs Engineering': numberCheck,
    '$ Engineering': numberCheck,
    '$ Airframe Material': numberCheck,
    '$ Miscellaneous': numberCheck,
    'BLHs NDT': numberCheck,
    '$ NDT': numberCheck,
    'BLHs Backshop': numberCheck,
    '$ Backshop': numberCheck,
    '$ Backshop Material': numberCheck,
    'BLHs Components': numberCheck,
    '$ Components': numberCheck,
    '$ Components Material': numberCheck,
    'BLHs Paint': numberCheck,
    '$ Paint': numberCheck,
  });
}

type AdjustmentErrorCols<T> = ColumnDef<ParseExcelFileRow<T>>[];

export function getErrorCols<T extends z.ZodRawShape>(schema: ZodObject<T>): AdjustmentErrorCols<T> {
  const cols: AdjustmentErrorCols<T> = [
    {
      id: 'rowNumber',
      header: '#',
      accessorFn: (row) => row.rowNum,
      meta: {
        className: 'w-11',
      },
    },
  ];

  for (const colName in schema.shape) {
    cols.push({
      id: colName,
      header: colName,
      accessorFn: (row) => {
        const issue = row.issues.find((issue) => issue.path[0] === colName);

        return issue?.message || '';
      },
    });
  }

  return cols;
}
