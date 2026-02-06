import type { ChangeEvent } from 'react';

import { useTranslation } from 'react-i18next';
import { LuChevronFirst, LuChevronLast, LuChevronLeft, LuChevronRight } from 'react-icons/lu';

import { Button } from '../button';

import { defaultRowsPerPageOptions } from './table-data';
import Styles from './table-styles';

import type { TablePaginationProps } from './table-types';

function Pagination<TData>(props: TablePaginationProps<TData>) {
  const { rowsPerPageOptions = defaultRowsPerPageOptions, loading, table, variant, customRowsPerPageText } = props;

  const {
    getCanNextPage,
    getCanPreviousPage,
    getRowCount,
    getState,
    firstPage,
    lastPage,
    nextPage,
    previousPage,
    setPageSize,
    setPageIndex,
  } = table;

  const {
    tablePagination,
    tablePaginationInfo,
    tablePaginationButtons,
    tablePaginationButtonsGroup,
    tablePaginationRowsPerPage,
  } = Styles({ variant });

  const { t } = useTranslation();

  const totalItems = getRowCount();
  const disablePrevious = !getCanPreviousPage();
  const disableNext = !getCanNextPage();

  const { pagination } = getState() || {};
  const { pageIndex = 0, pageSize = 10 } = pagination || {};

  const onChangePageSize = (event: ChangeEvent<HTMLSelectElement>) => {
    const newPageSize = Number.parseInt(event.target.value, 10);

    setPageSize(newPageSize);
    setPageIndex(0);
  };

  return (
    <div className={tablePagination()} id="table-pagination">
      <div className={tablePaginationInfo()}>
        <div>{customRowsPerPageText ?? t('components.table.pagination.rows-per-page')}</div>

        {/* TODO: Create Select Component */}
        <select value={pageSize} onChange={onChangePageSize} className={tablePaginationRowsPerPage()} disabled={loading}>
          {rowsPerPageOptions.map((option) => {
            return (
              <option key={option} value={option}>
                {option}
              </option>
            );
          })}
        </select>

        <div>
          {t('components.table.pagination.page-info', {
            from: pageIndex * pageSize + 1,
            to: Math.min((pageIndex + 1) * pageSize, totalItems),
            total: totalItems,
          })}
        </div>
      </div>

      <div className={tablePaginationButtons()}>
        <div className={tablePaginationButtonsGroup()}>
          <Button
            name="first"
            variant="icon-light"
            onClick={firstPage}
            disabled={disablePrevious || loading}
            title={disablePrevious ? undefined : t('components.table.pagination.first')}>
            <LuChevronFirst />
          </Button>

          <Button
            name="previous"
            variant="icon-light"
            onClick={previousPage}
            disabled={disablePrevious || loading}
            title={disablePrevious ? undefined : t('components.table.pagination.previous')}>
            <LuChevronLeft />
          </Button>
        </div>

        <div className={tablePaginationButtonsGroup()}>
          <Button
            name="next"
            variant="icon-light"
            onClick={nextPage}
            disabled={disableNext || loading}
            title={disableNext ? undefined : t('components.table.pagination.next')}>
            <LuChevronRight />
          </Button>

          <Button
            name="last"
            variant="icon-light"
            onClick={lastPage}
            disabled={disableNext || loading}
            title={disableNext ? undefined : t('components.table.pagination.last')}>
            <LuChevronLast />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default Pagination;
