import type { Dispatch, HTMLAttributes, SetStateAction } from 'react';

import type TableStyles from './table-styles';
import type { PaginationState, Row, RowData, Table, TableOptions } from '@tanstack/react-table';
import type { TableNotFoundProps } from 'components/table-not-found/table-not-found-types';
import type { VariantProps } from 'tailwind-variants';
import type { ApiPagination } from 'types';

export type CheckboxColumnProps<TData> = {
  uniqueSelect?: boolean;
  hideSelectAll?: boolean;
  onSelectRow?: (row: Row<TData>[]) => void;
  selectedIds: Set<string>;
  setSelectedIds: Dispatch<SetStateAction<Set<string>>>;
};

export type TableParams<TParams = Record<string, string | number>> = TParams & PaginationState;

export type TableActions<TData> = {
  onEdit?: (row: Row<TData>) => void;
  onDelete?: (row: Row<TData>) => void;
};

export type TableProps<TData> = Partial<TableOptions<TData>> & {
  pagination?: ApiPagination;
  actions?: TableActions<TData>;
  error?: Error;
  loading?: boolean;
  uniqueSelect?: boolean;
  hideSelectAll?: boolean;
  tooltipOverflow?: boolean;
  rowsPerPageOptions?: number[];
  TableNotFoundProps?: TableNotFoundProps;
  orderHeaders?: string[];
  resetRowListener?: unknown;
  headerSticky?: boolean;
  onOrder?: (orderHeaders: Record<string, 'asc' | 'desc' | 'none'>) => void;
  onSelectRow?: (row: Row<TData>[]) => void;
} & HTMLAttributes<HTMLTableElement> &
  VariantProps<typeof TableStyles>;

export type TablePaginationProps<TData> = {
  table: Table<TData>;
  rowsPerPageOptions?: number[];
  loading?: boolean;
  customRowsPerPageText?: string;
} & VariantProps<typeof TableStyles>;

declare module '@tanstack/react-table' {
  // This rule is disabled because generics are necessary for the type definition
  // eslint-disable-next-line unused-imports/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    // FilterFn?: (params: FilterFnType<TData>, value?: TValue) => JSX.Element;
    className?: string;
  }
}
