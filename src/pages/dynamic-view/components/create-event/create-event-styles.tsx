import { tv } from 'utils';

const CreateEventStyles = tv({
  slots: {
    modal: 'w-[44rem]',
    form: 'flex flex-col gap-3',
    section: 'flex gap-2 px-3',
    customsectionRow: 'mt-[30px] flex flex-1 flex-col gap-2',
    sectionRow: 'flex flex-1 flex-col gap-2',
    sectionRowSegment: '-mt-m flex flex-1 flex-col gap-2',
    datePickerWrapper: 'm-0',
    datePickerInput: 'text-body-xs-regular',
    datePickerPlaceholder: 'text-gray-200',
    checkboxLabel: 'text-body-xs-regular text-gray-600',
    checkboxBody: 'flex items-center',
    sectionTitle: 'text-left text-body-s-bold text-gray-900',
    segmentationTitle: 'flex items-center text-left text-body-xs-semibold text-gray-900',
    addSegmentationButton: 'flex flex-col items-center justify-center',
    eventInfoSection: 'flex flex-col gap-3 px-3',
    eventInfoRow: 'flex gap-2',
    segmentationContainer: 'flex flex-col gap-1',
    ratesContainer: 'flex flex-col gap-2',
  },
});

export default CreateEventStyles;
