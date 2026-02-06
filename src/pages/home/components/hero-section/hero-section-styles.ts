import { tv } from 'utils';

export const containerStyles = tv({
  base: [
    'flex h-[194px] max-w-[1032px] flex-col items-start rounded-[27px] bg-cover bg-[center_top_60%] bg-no-repeat bg-origin-border',
  ],
});

export const heroButtonStyles = tv({
  base: ['flex h-full w-[301px] items-center rounded-[12px] bg-white py-3 text-body-s-semibold text-neutral-900'],
});

export const innerContainerStyles = tv({
  base: ['pl-[35px] pt-[41px]'],
});

export const titleStyles = tv({
  base: ['text-[38px] font-bold leading-[45.6px] text-white'],
});

export const buttonsContainerStyles = tv({
  base: ['mt-[15px] flex gap-[21px]'],
});

export const iconStyles = tv({
  base: ['mx-4 size-10 stroke-[1.5] text-cardinal-700'],
});

export const logIcoStyles = tv({
  base: ['mx-4 size-10 text-cardinal-700'],
});

export const heroButtonIconStyles = tv({
  base: ['mx-4 size-10 rounded-full bg-cardinal-700 p-2 text-white'],
});

export const separatorStyles = tv({
  base: ['absolute left-[4.5rem] h-full w-px bg-gray-200'],
});

export const textStyles = tv({
  base: ['w-1/2 text-gray-900'],
});
