import { t } from 'i18next';
import { z } from 'zod';

import { hasNoExtraSpaces } from 'utils';

import type { Revision, UseState } from 'types';

const required = t('schemas.errors.required');

export const revisionSchema = z
  .object({
    isNew: z.boolean(),
    opCo: z.string().min(1, required),
    fromRevision: z.string(),
    creationMethod: z.string().optional(),
    typeOfCopy: z.string(),
    copyStartDate: z.date().nullable(),
    copyEndDate: z.date().nullable(),
    revisionName: z
      .string()
      .min(1, required)
      .max(120, { message: t('schemas.errors.max-characters', { max: 120 }) })
      .refine(hasNoExtraSpaces, {
        message: t('schemas.errors.extra-white-spaces'),
      }),
    revisionType: z.string().min(1, required),
    year: z.date().nullable(),
    week: z.string().min(1, required),
    comment: z
      .string()
      .min(1, required)
      .max(120, { message: t('schemas.errors.max-characters', { max: 120 }) })
      .refine(hasNoExtraSpaces, {
        message: t('schemas.errors.extra-white-spaces'),
      }),
    closure: z.date().nullable(),
    isOfficial: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.isNew && !data.creationMethod) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: required,
        path: ['creationMethod'],
      });
    }

    if (!data.year) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: required,
        path: ['year'],
      });
    }

    if (!data.closure) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: required,
        path: ['closure'],
      });
    }

    if (data.creationMethod === 'from-existing-revision') {
      if (!data.fromRevision) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: required,
          path: ['fromRevision'],
        });
      }

      if (!data.typeOfCopy) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: required,
          path: ['typeOfCopy'],
        });
      }

      if (data.typeOfCopy === 'date-range') {
        if (!data.copyStartDate) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: required,
            path: ['copyStartDate'],
          });
        }

        if (!data.copyEndDate) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: required,
            path: ['copyEndDate'],
          });
        }

        if (data.copyStartDate && data.copyEndDate && data.copyStartDate > data.copyEndDate) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Start date must be before or equal to End date',
            path: ['copyStartDate'],
          });
        }
      }
    }
  });

export type RevisionSchema = z.infer<typeof revisionSchema>;

export type RevisionFormState = {
  isNew: boolean;
  selected: Revision;
  values: RevisionSchema;
};

export type RevisionModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: RevisionFormState;
  onSelectAnotherRevision?: (revision?: Revision, localValues?: Record<string, string | undefined>) => void;
};
