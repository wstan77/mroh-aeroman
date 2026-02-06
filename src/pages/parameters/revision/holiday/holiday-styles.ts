import { tv } from 'tailwind-variants';

export const HolidayStyles = tv({
  slots: {
    modalBody: 'flex flex-col gap-3',
    modalErrorBody: 'flex flex-col items-center gap-[10px]',
    errorIcon: 'size-14 text-cardinal-700',
    errorTitle: 'text-[24px] font-semibold text-gray-950',
    errorSubtitle: 'mt-2 text-[18px] text-gray-600',
    errorContent: 'h-30 mb-4',
  },
});
