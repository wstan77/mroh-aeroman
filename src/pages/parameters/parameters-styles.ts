import { tv } from 'utils';

const ParametersStyles = tv({
  slots: {
    title: 'text-heading-h5 text-gray-950',
    table: 'w-full',
    tableActionsHeader: 'flex items-center gap-4',
    tableColorHeader: 'flex items-center gap-2 uppercase',
    colorIcon: 'size-8 rounded-full',
    tableActionsIcon: 'cursor-pointer text-gray-600',
    tabsContainer: 'flex flex-col gap-4 [&_[role=tablist]]:gap-y-4',
  },
});

export const container = tv({
  base: 'container flex min-w-full flex-col gap-6',
  variants: {
    blurred: {
      true: 'blur',
    },
  },
});

export default ParametersStyles;
