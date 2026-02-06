import { tv } from 'utils';

const PatternStyles = tv({
  slots: {
    dropdown: [
      'z-50 mt-[-5px] min-w-[400px] flex-wrap p-[10px] outline outline-1 -outline-offset-1 outline-gray-400',
      '-mx-4 flex max-h-96 flex-row gap-4 rounded-lg bg-white p-1',
    ],
    option: ['size-xxxxxl', 'hover:bg-neutral-300 focus:bg-neutral-300', 'aria-[selected="true"]:bg-neutral-400'],
    content: 'flex max-h-[200px] w-full flex-wrap gap-4 overflow-y-scroll pl-2',
    patternTitle: 'pl-2 pt-2 text-body-xs-semibold text-gray-950',
    patternImage: 'size-full object-none',
    empty: 'p-2 text-caption-semibold leading-4',
    arrow: 'transition-transform ease-in-out',
    disablePointer: 'pointer-events-none',
  },
  variants: {
    open: {
      true: {
        arrow: 'rotate-180',
      },
      false: {
        arrow: 'rotate-0',
      },
    },
  },
});

export default PatternStyles;
