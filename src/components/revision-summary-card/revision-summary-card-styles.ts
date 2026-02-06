import { tv } from 'utils';

const RevisionSummaryCardStyles = tv({
  base: ['flex flex-col rounded-lg bg-white p-6', 'shadow-m3-elevation-light-1'],
  variants: {
    selected: {
      true: 'border-2 border-cardinal-600',
      false: 'border border-gray-200',
    },
  },
  defaultVariants: {
    selected: false,
  },
});

export const cardHeaderStyles = tv({
  base: 'mb-4 flex items-center justify-between',
});

export const cardTitleStyles = tv({
  base: 'flex items-center gap-4',
  variants: {
    selected: {
      true: 'text-cardinal-600',
      false: 'text-gray-900',
    },
  },
});

export const cardTitleTextStyles = tv({
  base: 'text-subheading-2',
});

export const cardDescriptionStyles = tv({
  base: 'mb-2 text-body-s-regular text-gray-600',
});

export const cardOptionsStyles = tv({
  base: 'flex flex-col gap-2',
});

export const cardListStyles = tv({
  base: 'mt-4 divide-y divide-gray-100',
});

export const cardListItemStyles = tv({
  base: 'cursor-pointer py-2 pl-4 text-body-xs-semibold font-semibold text-gray-900',
});

export const viewSectionButton = tv({
  base: 'text-body-xs-bold',
});

export default RevisionSummaryCardStyles;
