import { tv } from 'utils';

const DynamicViewStyles = tv({
  slots: {
    container: 'container relative flex min-h-full min-w-full flex-col gap-2',
    title: 'text-heading-h5 text-gray-950',
    headerContainer: 'flex items-center gap-1',
    filtersContainer: 'sticky -top-xxxl left-0 z-10 flex h-[66px] gap-3 bg-[#f9f9f9]',
    quickActionsContainer: 'flex flex-col items-center gap-2',
    quickActionsButtons: 'flex items-center gap-1',
  },
});

export default DynamicViewStyles;
