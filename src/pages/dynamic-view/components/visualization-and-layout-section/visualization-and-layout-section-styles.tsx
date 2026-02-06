import { tv } from 'utils';

const VisualizationAndLayoutSectionStyles = tv({
  slots: {
    container: 'flex flex-col items-center gap-3',
    buttonsContainer: 'flex items-center gap-1',
    button:
      'hover: border border-gray-400 bg-white text-body-xl-semibold text-gray-900 hover:bg-neutral-200 disabled:border-gray-200 disabled:text-gray-300 aria-expanded:border-cardinal-700 aria-expanded:text-cardinal-700',
    title: 'text-caption-semibold',
    select:
      'hover: caption-bold h-8 w-[90px] rounded-full border border-gray-400 bg-white px-4 py-2 text-[14px] font-semibold text-gray-900 hover:bg-neutral-200 focus-visible:outline-none active:translate-y-px disabled:pointer-events-none disabled:translate-y-0 disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-300 disabled:shadow-none aria-expanded:border-cardinal-700 aria-expanded:text-cardinal-700',
  },
});

export default VisualizationAndLayoutSectionStyles;
