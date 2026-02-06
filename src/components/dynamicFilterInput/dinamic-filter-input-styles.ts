import { tv } from 'utils';

const dianmicFilterInputStyles = tv({
  slots: {
    enterButton: 'cursor-pointer text-[#49454F]',
    checkbox:
      'mr-xl size-6 appearance-none rounded border border-gray-300 checked:border-transparent checked:bg-[#CD3345] checked:before:mt-[-5px] checked:before:block checked:before:text-center checked:before:text-body-m-regular checked:before:text-white checked:before:content-["✓"] focus:ring-0',
    optionsStyle: 'absolute z-10 mt-2 max-h-60 w-full overflow-y-auto rounded-md border bg-white shadow-md',
    onOptionStyle: 'cursor-pointer px-4 py-2 hover:bg-gray-100',
    inputOption: 'mb-[10px] flex items-center gap-2.5',
  },
});

export default dianmicFilterInputStyles;
