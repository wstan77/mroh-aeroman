import { useEffect, useMemo, useRef, useState } from 'react';

import { Tooltip } from '@mantine/core';
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { LuAlertCircle, LuArrowDown, LuArrowUp, LuArrowUpDown, LuPen, LuTrash2 } from 'react-icons/lu';

import Button from 'components/button';
import TableNotFound from 'components/table-not-found';
import { emptyArray } from 'utils';

import { Loader } from '../loader';

import Pagination from './table-pagination';
import Styles from './table-styles';
import { checkboxColumn, getPinningStyles } from './table-utils';

import type { TableProps } from './table-types';
import type { Row } from '@tanstack/react-table';
import type { SortCriteria } from 'types/utils';

const defaultOrderHeaders: string[] = [];

function Table<TData>(props: TableProps<TData>) {
  const {
    data = emptyArray,
    columns = emptyArray,
    pagination,
    className,
    actions,
    error,
    loading,
    initialState,
    uniqueSelect,
    hideSelectAll,
    rowsPerPageOptions,
    variant = 'default',
    TableNotFoundProps,
    orderHeaders = defaultOrderHeaders,
    resetRowListener,
    onOrder,
    onSelectRow,
    headerSticky = true,
    tooltipOverflow = false,
    ...restOfProps
  } = props;

  const onSelectRowRef = useRef<typeof onSelectRow>();
  const tableRef = useRef<HTMLTableElement | null>(null);

  useEffect(() => {
    onSelectRowRef.current = onSelectRow;
  }, [onSelectRow]);

  // PERSISTENT SELECTION BETWEEN PAGES
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Single handler that notifies using the current snapshot of selectedIds
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const handleSelectRow = (rowsOnPage: Row<TData>[]) => {
    onSelectRowRef.current?.(rowsOnPage);
  };

  const [orderState, setOrderState] = useState<SortCriteria>(() =>
    Object.fromEntries(orderHeaders.map((header) => [header, 'none'])),
  );

  const { pageSize = 5, returnedItems = 5, pageIndex = 0, totalItems = 10 } = pagination || {};

  const handleOrderClick = (headerId: string) => {
    setOrderState((prevState) => {
      const currentOrder = prevState[headerId];
      let nextOrder: 'asc' | 'desc' | 'none';

      switch (currentOrder) {
        case 'asc': {
          nextOrder = 'desc';
          break;
        }

        case 'desc': {
          nextOrder = 'none';
          break;
        }

        default: {
          nextOrder = 'asc';
        }
      }

      onOrder?.({ ...orderState, [headerId]: nextOrder });

      return { ...prevState, [headerId]: nextOrder };
    });
  };

  const localColumns = useMemo(() => {
    return onSelectRow
      ? [
          checkboxColumn({
            hideSelectAll,
            uniqueSelect,
            onSelectRow: handleSelectRow,
            selectedIds,
            setSelectedIds,
          }),
          ...columns,
        ]
      : columns;
  }, [columns, hideSelectAll, onSelectRow, uniqueSelect, handleSelectRow, selectedIds]);

  const table = useReactTable<TData>({
    data,
    columns: localColumns,
    rowCount: totalItems,
    manualFiltering: true,
    manualPagination: true,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row: any) => String(row.id),
    ...restOfProps,
    state: {
      ...restOfProps?.state,
      pagination: {
        pageSize,
        pageIndex,
        ...restOfProps?.state?.pagination,
      },
    },
    defaultColumn: {
      size: 180,
      ...restOfProps?.defaultColumn,
    },
    initialState: {
      ...initialState,
      columnPinning: {
        ...initialState?.columnPinning,
        left: onSelectRow ? ['select', ...(initialState?.columnPinning?.left || [])] : initialState?.columnPinning?.left || [],
      },
    },
  });

  const { rows = [] } = table.getRowModel();
  const isPinned = table.getIsSomeColumnsPinned();

  const {
    container,
    tableContainer,
    table: tableStyle,
    tableHeaderCell,
    tableDataCell,
    tableData,
    tableHeaderActions,
    tableHeader,
    tableRow,
    TableActions,
    tableRowHeader,
    errorSection,
    errorSectionMessage,
    errorSectionTitle,
    tableHead,
    emptyRow,
    paginationContainer,
  } = Styles({ variant, isPinned });

  const fillRows = Array.from({ length: returnedItems < 5 ? pageSize - rows.length : 0 });

  const displaySortIcon = (currentOrder: string) => {
    if (currentOrder === 'asc') {
      return <LuArrowUp size={16} className="min-h-4 min-w-4" />;
    }

    if (currentOrder === 'desc') {
      return <LuArrowDown size={16} className="min-h-4 min-w-4" />;
    }

    return <LuArrowUpDown size={16} className="min-h-4 min-w-4" />;
  };

  useEffect(() => {
    if (resetRowListener) {
      table.resetRowSelection();
      setSelectedIds(new Set());
      onSelectRowRef.current?.([]);
    }
  }, [table, resetRowListener]);

  useEffect(() => {
    const mainContainer = document.getElementById('main-shell');
    const tableContainer = document.getElementById('table-container');
    const pagination = document.getElementById('table-pagination-container');

    if (!mainContainer || !tableContainer) {
      return;
    }

    let scrollTimeout: ReturnType<typeof setTimeout> | null = null;

    function syncScrollLeft(target: HTMLElement | null, value: number) {
      if (!target) {
        return;
      }

      if (value === 0 || target.scrollLeft === value) {
        return;
      }

      target.scrollLeft = value;
    }

    function scheduleScrollSync(target: HTMLElement | null, value: number) {
      requestAnimationFrame(() => syncScrollLeft(target, value));
    }

    const handleScroll = () => {
      if (!tableRef.current) {
        return;
      }

      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }

      // getting the containers position.

      const scrollX = mainContainer.scrollLeft;
      const scrollTableX = tableContainer.scrollLeft;

      // Debouncing the action to set the X position
      scrollTimeout = setTimeout(() => {
        const rect = tableRef.current?.getBoundingClientRect();

        // Table header is on the top of the screen
        if (rect && rect?.top <= 0) {
          tableContainer?.classList.remove('overflow-x-auto');
          tableContainer?.classList.add('mb-10');

          if (columns.length > 10) {
            mainContainer?.classList.add('pl-0');

            pagination?.classList.add('fixed');
            pagination?.classList.add('bottom-4');
            pagination?.classList.add('mb-4');

            // set the position to main container from table position in X
            scheduleScrollSync(mainContainer, scrollTableX);
          }
        } else {
          tableContainer.classList.add('overflow-x-auto');
          tableContainer.classList.remove('mb-10');
          mainContainer?.classList.remove('pl-0');
          pagination?.classList.remove('fixed', 'bottom-4', 'mb-4');

          // set the position to table container from main position in X
          scheduleScrollSync(tableContainer, scrollX);
        }
      }, 150);
    };

    if (!mainContainer) {
      console.warn('Could not find element container');

      return;
    }

    mainContainer.addEventListener('scroll', handleScroll);

    return () => {
      mainContainer.removeEventListener('scroll', handleScroll);

      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }
    };
  }, [columns.length]);

  return (
    <div className={container()}>
      <div className={tableContainer()} id="table-container">
        <table className={tableStyle({ className })} ref={tableRef}>
          <thead className={`${headerSticky ? tableHead() : ''}`}>
            {table.getHeaderGroups().map((headerGroup) => {
              const { id, headers } = headerGroup;

              return (
                <tr key={id} className={tableRowHeader()}>
                  {headers.map((header) => {
                    const { column, colSpan, id, isPlaceholder, getContext } = header;
                    const { columnDef } = column;
                    const { className } = columnDef.meta || {};

                    const isOrderedHeader = orderHeaders.includes(columnDef.id || '');
                    const currentOrder = orderState[columnDef.id || 'none'];

                    return (
                      <th
                        key={id}
                        colSpan={colSpan}
                        className={tableHeader({ className })}
                        data-checkbox={columnDef.id === 'select'}
                        style={{ width: column.getSize(), ...getPinningStyles(column) }}>
                        {isPlaceholder ? null : (
                          <div className={tableHeaderCell()} data-checkbox={column.id === 'select'}>
                            {flexRender(columnDef.header, getContext())}

                            {isOrderedHeader && (
                              <button onClick={() => handleOrderClick(columnDef.id || '')} aria-label="Sort" type="button">
                                {displaySortIcon(currentOrder)}
                              </button>
                            )}
                          </div>
                        )}
                      </th>
                    );
                  })}

                  {actions ? (
                    <th colSpan={1} className={tableHeaderActions()}>
                      <div className={tableHeaderCell()}>Actions</div>
                    </th>
                  ) : undefined}
                </tr>
              );
            })}
          </thead>

          {error ? (
            <tbody>
              <tr>
                <td colSpan={columns.length}>
                  <div className={errorSection()}>
                    <LuAlertCircle size={40} />

                    <div className={errorSectionTitle()}>{error.name}</div>

                    <div className={errorSectionMessage()}>{error.message}</div>
                  </div>
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody>
              {loading ? <Loader absolute fullSize blurBackdrop size={40} /> : undefined}

              {rows.length > 0 || loading ? (
                rows.map((row) => {
                  const { id } = row;

                  return (
                    <tr key={id} className={tableRow()}>
                      {row.getVisibleCells().map((cell) => {
                        const { column, id, getContext } = cell;
                        const { columnDef } = column;
                        const { className } = columnDef.meta || {};
                        const cellValue = cell.getValue();

                        return (
                          <td
                            key={id}
                            className={tableData({ className })}
                            data-checkbox={column.id === 'select'}
                            style={{ width: column.getSize(), ...getPinningStyles(column) }}>
                            <div className={tableDataCell()} data-checkbox={column.id === 'select'}>
                              {tooltipOverflow && cellValue ? (
                                <Tooltip withArrow label={String(cell.getValue())} zIndex={900}>
                                  <div className="truncate">{flexRender(columnDef.cell, getContext())}</div>
                                </Tooltip>
                              ) : (
                                flexRender(columnDef.cell, getContext())
                              )}
                            </div>
                          </td>
                        );
                      })}

                      {actions ? (
                        <td colSpan={1} className={TableActions()}>
                          <div className={tableDataCell()}>
                            {actions.onDelete ? (
                              <Button variant="icon-secondary" no-outlined onClick={() => actions.onDelete?.(row)}>
                                <LuTrash2 size={20} />
                              </Button>
                            ) : undefined}

                            {actions.onEdit ? (
                              <Button variant="icon-secondary" no-outlined onClick={() => actions.onEdit?.(row)}>
                                <LuPen size={20} />
                              </Button>
                            ) : undefined}
                          </div>
                        </td>
                      ) : undefined}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={actions ? columns.length + 1 : columns.length}>
                    <TableNotFound {...TableNotFoundProps} />
                  </td>
                </tr>
              )}

              {rows.length > 0
                ? fillRows.map((_, index) => {
                    const key = `fill-row-${index}`;

                    return (
                      <tr key={key}>
                        <td colSpan={columns.length} className={emptyRow()} />
                      </tr>
                    );
                  })
                : undefined}
            </tbody>
          )}
        </table>
      </div>

      <div className={paginationContainer()}>
        <div className="bottom-0 z-0 self-end" id="table-pagination-container">
          <Pagination table={table} loading={loading} rowsPerPageOptions={rowsPerPageOptions} variant={variant} />
        </div>
      </div>
    </div>
  );
}

export default Table;
