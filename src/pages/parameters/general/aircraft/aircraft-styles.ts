import { tv } from 'utils';

export const AircraftModalStyles = tv({
  slots: {
    modalBody: 'flex flex-col gap-3',
    modalErrorBody: 'flex flex-col items-center gap-[10px]',
    errorIcon: 'size-14 text-cardinal-700',
    errorTitle: 'text-[24px] font-semibold text-gray-950',
    errorSubtitle: 'mt-2 text-[18px] text-gray-600',
    errorContent: 'h-30 mb-4',
    longTab:
      'mantine-Tabs-tab w-[205px] border-b-[3px] border-b-neutral-600 pl-0 text-left text-body-xs-regular text-neutral-600 data-[active=true]:border-b-cardinal-600 data-[active=true]:text-body-xs-bold data-[active=true]:text-cardinal-600',
  },
});

export const AircraftStyles = tv({
  slots: {
    table: 'w-full',
    headerContainer: 'flex w-full justify-between',
    actionsContainer: 'flex gap-3',
    menuItem: 'rounded-none py-3.5 text-body-xs-regular text-gray-950',
    excelMenuItem: 'border-b border-solid border-gray-200',
  },
});
