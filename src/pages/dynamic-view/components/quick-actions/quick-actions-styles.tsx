import { tv } from 'utils';

const QuickActionsStyles = tv({
  slots: {
    quickActionsContainer: 'flex flex-col items-center gap-3',
    quickActionsButtons: 'flex items-center gap-1 p-0',
    quickActionsButton:
      'hover: border border-gray-400 bg-white p-0 text-gray-900 hover:bg-neutral-200 disabled:pointer-events-auto disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-300 aria-expanded:border-cardinal-700 aria-expanded:text-cardinal-700',
    quickActionsTitle: 'text-caption-semibold',
  },
});

export default QuickActionsStyles;
