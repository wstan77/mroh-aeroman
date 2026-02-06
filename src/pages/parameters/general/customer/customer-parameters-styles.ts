import { tv } from 'utils';

export const CustomerParametersModalStyles = tv({
  slots: {
    modalBody: 'flex flex-col gap-3',
    modalErrorBody: 'flex flex-col items-center gap-[10px]',
    errorIcon: 'size-14 text-cardinal-700',
    errorTitle: 'text-[24px] font-semibold text-gray-950',
    errorSubtitle: 'mt-2 text-[18px] text-gray-600',
    errorContent: 'h-30 mb-4',
  },
});

export const CustomerParametersStyles = tv({
  slots: {
    table: 'w-full',
    headerContainer: 'flex w-full justify-between',
    actionsContainer: 'flex gap-3',
    menuItem: 'rounded-none py-3.5 text-body-xs-regular text-gray-950',
    excelMenuItem: 'border-b border-solid border-gray-200',
  },
});
