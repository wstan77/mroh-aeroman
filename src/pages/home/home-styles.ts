import { tv } from 'utils';

const HomeStyles = tv({
  slots: {
    iconFile: 'flex size-10 items-center justify-center rounded-full bg-[#FFF0F0D4]',
    revisionTitle: 'block max-w-36 truncate',
    icon: 'size-5 text-cardinal-800',
    dots: 'size-5 text-gray-300 group-hover:text-cardinal-600 group-aria-expanded:text-cardinal-700',
    container: 'container flex min-w-full flex-col gap-4',
    title: 'bg-orange-100',
    table: 'w-full',
    filtersContainer: 'flex items-center justify-between gap-4',
  },
});

export default HomeStyles;
