import type { CSSProperties } from 'react';

import Checkbox from 'components/checkbox';

import type { CheckboxColumnProps } from './table-types';
import type { Column, ColumnDef, Table } from '@tanstack/react-table';

export function checkboxColumn<TData>(props: CheckboxColumnProps<TData>): ColumnDef<TData> {
  const { uniqueSelect, hideSelectAll, onSelectRow, selectedIds, setSelectedIds } = props;

  const keyOf = (row: any) => String(row.id);

  return {
    id: 'select',
    size: 50,
    header: hideSelectAll
      ? undefined
      : ({ table }) => {
          const visibleRows = table.getRowModel().rows;

          if (visibleRows.length === 0) {
            return <div />;
          }

          const allSelected = visibleRows.every((r) => selectedIds.has(keyOf(r)));
          const someSelected = visibleRows.some((r) => selectedIds.has(keyOf(r)));

          const toggleAll = () => {
            setSelectedIds((prev) => {
              const next = new Set(prev);

              if (allSelected) {
                for (const row of visibleRows) {
                  next.delete(keyOf(row));
                }
              } else {
                if (uniqueSelect) {
                  next.clear();
                }

                for (const row of visibleRows) {
                  next.add(keyOf(row));
                }
              }

              const selectedOnPage: typeof visibleRows = [];

              for (const row of visibleRows) {
                if (next.has(keyOf(row))) {
                  selectedOnPage.push(row);
                }
              }

              onSelectRow?.(selectedOnPage);

              return next;
            });
          };

          return <Checkbox checked={allSelected} indeterminate={!allSelected && someSelected} onChange={toggleAll} />;
        },
    cell: ({ row, table }) => {
      const k = keyOf(row);
      const isSelected = selectedIds.has(k);

      function getSelectedRowsOnTable(table: Table<TData>, next: Set<string>) {
        return table.getRowModel().rows.filter((row) => next.has(keyOf(row)));
      }

      const toggleOne = () => {
        setSelectedIds((prev) => {
          const next = new Set(prev);

          if (uniqueSelect) {
            next.clear();
          }

          if (isSelected) {
            next.delete(k);
          } else {
            next.add(k);
          }

          const selectedRows = getSelectedRowsOnTable(table, next);

          onSelectRow?.(selectedRows);

          return next;
        });
      };

      return <Checkbox checked={isSelected} onChange={toggleOne} />;
    },
  };
}

export function getPinningStyles<TData>(column: Column<TData>): CSSProperties {
  const isPinned = column.getIsPinned();
  const isLastLeftPinnedColumn = isPinned === 'left' && column.getIsLastColumn('left');

  if (!isPinned) {
    return {};
  }

  return {
    boxShadow: isLastLeftPinnedColumn ? 'inset -1px -1px 0px 0px #EAECF0' : undefined,
    left: isPinned === 'left' ? `${column.getStart('left')}px` : undefined,
    right: isPinned === 'right' ? `${column.getAfter('right')}px` : undefined,
    position: isPinned ? 'sticky' : 'relative',
    zIndex: isPinned ? 1 : 0,
  };
}
