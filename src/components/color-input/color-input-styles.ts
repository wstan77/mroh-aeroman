import { tv } from 'utils';

export const ColorSwatchStyles = tv({
  base: 'mr-3 [&_span]:size-6 [&_span]:rounded-none',
});

export const ColorInputStyles = tv({
  slots: {
    wrapper: 'w-full',
    input:
      'h-auto rounded-lg border-gray-400 py-2.5 text-body-xs-regular placeholder-gray-200 hover:border-gray-500 data-[error=true]:border-cardinal-500 data-[error=true]:text-cardinal-500 data-[error=true]:placeholder-cardinal-500',
    dropdown: 'z-[1000]',
    errorStyle: 'text-start',
    customLabel:
      'absolute -top-1.5 left-3 z-[1] bg-[linear-gradient(transparent_5px,_white_0px_7px,_transparent_0px)] px-px align-middle text-[12px] leading-3 text-gray-600 transition-all duration-100 ease-in-out group-focus-within:-top-1.5 group-focus-within:left-3 group-focus-within:bg-[linear-gradient(transparent_6px,_white_0px_8px,_transparent_0px)] group-focus-within:px-px group-focus-within:text-[12px] group-focus-within:leading-3 data-[error=true]:text-cardinal-500',
  },
});
