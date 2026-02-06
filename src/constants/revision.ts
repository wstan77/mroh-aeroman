export type TypeOfCopy = 'date-range' | 'entire-revision';

export const creationMethodValue: Record<TypeOfCopy, string> = {
  'date-range': 'DATE_RANGE_COPY',
  'entire-revision': 'ENTIRE_COPY',
};

export const CREATION_METHOD_BLANK = 'new-blank-revision';
