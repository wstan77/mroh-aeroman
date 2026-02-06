import { tv } from 'utils';

const RevisionStyles = tv({
  slots: {
    container: 'container flex min-w-full flex-col gap-6',
    banner: 'flex h-[125px] w-full rounded-[27px] border-2 border-b-gray-200 bg-white py-xxl align-middle',
    innerContainer: 'flex w-1/3 items-center justify-center p-3',
    containerContent: 'flex flex-col items-baseline',
    middleContainer: 'flex w-1/3 flex-col items-center justify-center border-x-2 border-gray-200 p-3 text-right',
    lastContainer: 'flex w-1/3 flex-col items-center justify-center p-3',
    bannerTitle: 'w-80 truncate text-left text-body-m-regular font-bold text-gray-950',
    bannerSubtitle: 'text-body-s-regular text-gray-950',
    copyOption:
      'flex cursor-pointer items-center gap-2 text-body-s-regular font-semibold text-gray-950 transition-transform duration-150 focus:outline-none active:scale-90',
    editOption:
      'flex items-center gap-2 text-body-s-regular font-semibold text-gray-950 transition-transform duration-150 focus:outline-none active:scale-90',
    dashboard: 'grid w-full grid-cols-1 gap-6 md:grid-cols-2',
  },
});

export default RevisionStyles;
