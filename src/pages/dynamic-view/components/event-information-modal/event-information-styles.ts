import { tv } from 'utils';

export const EventInformationStyles = tv({
  slots: {
    collapsedContent: 'flex flex-col pb-2 pl-[0.7rem]',
    finishline: 'mt-2.5 h-xxxxs w-full bg-gray-200',
    segmentTitle: 'body-xxs-regular text-left font-bold',
    collapsedTitle: 'body-xxs-regular text-left font-semibold',
    collapsedText: 'body-xxs-regular break-all text-left',
    rowContent: 'flex gap-4',
    colContent: 'flex-1',
    contentItem: 'align-left flex min-w-0 flex-row gap-2 break-normal',
  },
});
