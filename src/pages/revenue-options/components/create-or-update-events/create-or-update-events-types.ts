import type { createEventsSchema, updateEventSchema } from './create-or-update-events-data';
import type { Revision, UseState } from 'types';
import type { z, ZodIssue } from 'zod';

export type CreateOrUpdateEventsModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  revision?: Revision;
  invalidate: () => void;
  revisionId: string;
};

export type CreateEventsSchema = z.infer<ReturnType<typeof createEventsSchema>>;
export type UpdateEventsSchema = z.infer<ReturnType<typeof updateEventSchema>>;

export type CreateEventsSchemaBatchFileError = CreateEventsSchema & {
  issues: ZodIssue[];
  rowNum: number;
};

export type UpdateEventsSchemaBatchFileError = UpdateEventsSchema & {
  issues: ZodIssue[];
  rowNum: number;
};
