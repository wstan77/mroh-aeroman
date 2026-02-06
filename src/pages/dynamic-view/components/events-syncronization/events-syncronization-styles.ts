import { tv } from 'utils';

const EventSyncStyles = tv({
  slots: {
    dateInput: 'w-[234px]',
    dateInputContainer: 'container mb-3 flex w-[584px]',
    filterContainer: 'flex w-full flex-col items-baseline',
    filterTitle: 'mb-2 text-[18px] font-semibold',
    totalResults: 'mb-2',
    tableContainer: 'flex w-full flex-col items-center justify-center',
    filter: 'flex w-full justify-start',
    notResultFound: 'flex h-[250px] w-full flex-col items-center justify-center',
    longTab:
      'mantine-Tabs-tab w-[192px] border-b-[3px] border-b-neutral-600 pl-0 text-left text-body-xs-regular text-neutral-600 data-[active=true]:border-b-cardinal-600 data-[active=true]:text-body-xs-bold data-[active=true]:text-cardinal-600',
  },
});

export default EventSyncStyles;
