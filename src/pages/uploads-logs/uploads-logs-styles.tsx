import { tv } from 'utils';

const UploadsLogsStyles = tv({
  slots: {
    container: 'container relative flex h-screen max-h-full min-h-full min-w-full flex-col gap-6',
    title: 'text-heading-h5 text-gray-950',
    filterButton: 'text-gray-500',
    longTab:
      'mantine-Tabs-tab w-[260px] border-b-[3px] border-b-neutral-600 pl-0 text-left text-body-xs-regular text-neutral-600 data-[active=true]:border-b-cardinal-600 data-[active=true]:text-body-xs-bold data-[active=true]:text-cardinal-600',
  },
  variants: {
    filterButtonActive: {
      true: {
        filterButton: [
          'bg-cardinal-50 text-cardinal-600 outline-cardinal-700',
          'focus:bg-cardinal-50 focus:outline-1 focus:-outline-offset-1 focus:outline-cardinal-700',
        ],
      },
    },
  },
});

export default UploadsLogsStyles;
