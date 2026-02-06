import type { ParsingOptions, Sheet2JSONOpts } from 'xlsx';
import type { ZodIssue, ZodSchema } from 'zod';

export type ParseExcelFilePropsSheet<T> = Sheet2JSONOpts & {
  name?: string;
  index?: number;
  maxRows?: number;
  schema: ZodSchema<T>;
};

export type ParseExcelFileProps<T> = Omit<ParsingOptions, 'sheets'> & {
  file: File;
  sheets: ParseExcelFilePropsSheet<T>[];
};

export type ParseExcelFileRow<TData> = TData & {
  issues: ZodIssue[];
  rowNum: number;
};

export type ParseExcelFileSheet<TData> = {
  name?: string;
  index?: number;
  data: TData[];
  rows: ParseExcelFileRow<TData>[];
  rowsWithIssues: ParseExcelFileRow<TData>[];
  issuesCount: number;
  hasError: boolean;
  exceedsMaxRows: boolean;
};

type CellValue = string | number | boolean | Date;

export type RowObject = Record<string, CellValue>;
