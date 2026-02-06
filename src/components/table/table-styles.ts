import { tv } from 'utils';

const TableStyles = tv({
  slots: {
    tableContainer: 'z-10 flex max-w-[calc(100vw-7.5rem-4rem)] overflow-x-auto rounded-xl outline outline-gray-100',
    table: 'table min-h-96 w-full table-fixed border-collapse rounded-xl shadow-table-border outline outline-1',
    tableRowHeader: 'first:[&_th:first-child]:rounded-tl-xl last:[&_th:last-child]:rounded-tr-xl',
    tableHeader: 'gap-3 border-none bg-neutral-100 px-6 py-3 shadow-table-cell-bottom-border data-[checkbox=true]:px-5',
    tableHeaderActions: 'w-[200px] gap-3 border-none px-6 py-3 shadow-table-cell-bottom-border',
    tableHeaderCell: 'flex size-full gap-2 text-caption-bold data-[checkbox=true]:justify-center',
    tableHead: 'sticky -top-8 z-10 bg-neutral-100',
    tableData: 'gap-3 border-none px-6 py-3 data-[checkbox=true]:px-5',
    tableDataCell: 'flex min-h-12 w-full items-center gap-2 break-all text-caption-regular data-[checkbox=true]:justify-center',
    tableRow: 'shadow-table-cell-bottom-border',
    TableActions: 'w-[200px] gap-3 border-none px-4 py-3',
    tablePagination: 'flex h-10 items-center justify-center gap-10 self-end',
    tablePaginationInfo: 'flex items-center justify-center gap-2.5 text-caption-regular',
    tablePaginationButtons: 'flex items-center justify-center gap-6',
    tablePaginationButtonsGroup: 'flex items-center justify-center gap-1',
    tablePaginationRowsPerPage: [
      'flex h-10 rounded-lg px-2 text-body-xs-semibold',
      'border-r-8 border-r-transparent outline outline-1 outline-gray-200',
    ],
    emptyRow: 'h-[4.5rem]',
    container: 'flex w-fit flex-col gap-4',
    errorSection: 'flex flex-col items-center justify-center gap-2 text-cardinal-800',
    errorSectionTitle: 'text-body-l-bold',
    errorSectionMessage: 'text-body-xs-regular',
    emptySection: 'flex flex-col items-center justify-center gap-2',
    paginationContainer: 'flex justify-end',
  },
  variants: {
    variant: {
      default: {
        table: 'bg-white outline-gray-100',
        tableHeader: 'bg-neutral-100',
        tableHeaderCell: 'text-gray-900',
        tableDataCell: 'text-gray-600',
      },
      notFound: {
        tablePaginationRowsPerPage: 'border-none',
        table: 'shadow-none outline-none',
        tableHeaderCell: 'text-[#475467]',
      },
      inModal: {
        container: 'w-full overflow-scroll rounded-xl bg-white',
        table: 'min-h-0 outline-none outline-[#EAECF0]',
        tableRow: 'border-b border-b-gray-100',
        tableRowHeader: 'sticky top-0 z-10 rounded-t-xl',
        tableHeader: 'bg-neutral-100 px-2',
        tableHeaderCell: 'justify-start',
        tableData: 'bg-neutral-100 px-2',
        tableDataCell: 'min-h-4 justify-start text-body-xs-regular text-gray-900',
        tablePagination: 'hidden',
      },

      inModalPagination: {
        container: 'w-full overflow-hidden rounded-xl bg-white',
        tableDataCell: 'weight-400 h-6 w-full justify-center text-center text-[10px] text-[#475467]',
        tableHeaderCell: 'w-full justify-center text-center text-[12px] text-[#475467]',
        tableData: 'p-0',
        paginationContainer: 'mt-[-13px] flex justify-end bg-[rgb(245_247_253/var(--tw-bg-opacity))] p-[5px]',
      },
      inModalSync: {
        container: 'w-fit overflow-hidden rounded-xl bg-white',
        tableDataCell: 'weight-400 h-6 w-full justify-center text-center text-[10px] text-[#475467]',
        tableHeader: 'bg-neutral-200 px-0 text-gray-950 data-[checkbox=true]:!w-xl data-[checkbox=true]:px-0',
        tableHeaderCell: 'body-xxs-regular w-full justify-center text-center font-semibold text-gray-950',
        tableData: 'p-0',
        table: 'w-[800px]',
        paginationContainer: 'mt-[-13px] flex justify-end bg-[rgb(245_247_253/var(--tw-bg-opacity))] p-[5px]',
      },
    },
    isPinned: {
      true: {
        tableRow: 'relative',
        tableData: 'bg-white shadow-table-cell-bottom-border',
        TableActions: 'bg-white shadow-table-cell-bottom-border',
        tableHeader: '',
      },
    },
  },
  defaultVariants: {
    variant: 'default',
    isPinned: false,
  },
});

export default TableStyles;
