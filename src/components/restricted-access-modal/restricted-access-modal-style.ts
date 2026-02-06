import { tv } from 'utils';

// eslint-disable-next-line tailwindcss/enforces-negative-arbitrary-values
export const RestrictedAccessModalStyles = tv({
  slots: {
    modalBody: 'flex flex-col gap-3',
    modalErrorBody: 'flex flex-col items-center gap-[10px]',
    errorIcon: 'size-16 text-cardinal-700',
    errorTitle: 'text-[24px] font-semibold text-gray-950',
    errorDescription: '-mb-[22px] text-[18px] text-gray-600',
    errorContent: 'h-30 mb-4',
  },
});
