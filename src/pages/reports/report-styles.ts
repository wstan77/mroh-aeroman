import { tv } from 'utils';

// eslint-disable-next-line tailwindcss/enforces-negative-arbitrary-values
export const ReportCard = tv({
  base: ['flex flex-col rounded-lg bg-white p-6', 'p-lg', '-ml-[15px] mb-5'],
});

export const cardTitleTextStyles = tv({
  base: 'body-xs-semibold',
});

export const sectionRow = tv({
  base: 'flex max-w-[362px] flex-1 flex-col gap-3',
});

export const sectionRowWithMargin = tv({
  base: '-mt-px flex max-w-[362px] flex-1 flex-col gap-3',
});

export const sectionRowFullSize = tv({
  base: 'flex max-w-full flex-1 flex-col gap-3',
});

export const section = tv({
  base: 'flex gap-6 py-3',
});

export const sectionSmall = tv({
  base: '-mt-5 flex gap-6',
});

export const button = tv({
  base: 'min-w-240',
});
