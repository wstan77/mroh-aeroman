import { tv } from 'utils';

const RevisionStyles = tv({
  slots: {
    banner:
      'absolute right-0 flex h-[50px] w-[502px] justify-between rounded-[9px] border-2 border-b-gray-200 bg-white py-[6px] align-middle',
    innerContainer: 'flex w-[350px] items-center justify-center',

    containerContent: 'flex flex-col items-baseline',
    iconContainer: 'flex w-[15px] flex-col items-baseline',
    middleContainer: 'flex size-full flex-col justify-center border-l-2 border-gray-200 p-3 text-right',
    lastContainer: 'flex flex-col items-center justify-center p-3',
    bannerTitle:
      'max-w-250 overflow-hidden truncate whitespace-nowrap text-start text-caption-regular font-bold text-[#372F2F]',
    bannerSubtitle: 'text-body-xxs-regular text-[#372F2F]',
    copyOption:
      'flex cursor-pointer items-center gap-2 text-body-s-regular font-semibold text-gray-950 transition-transform duration-150 focus:outline-none active:scale-90',
    editOption:
      'flex items-center gap-2 text-body-s-regular font-semibold text-gray-950 transition-transform duration-150 focus:outline-none active:scale-90',
  },
});

export default RevisionStyles;
