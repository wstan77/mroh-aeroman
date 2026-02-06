import { tv } from 'utils';

const FloatingButtonStyles = tv({
  slots: {
    mainButton: 'size-[42px] rounded-full',
    childButton: 'size-[35px] rounded-full bg-cardinal-700 p-0',
    mainDropdown: 'flex flex-col gap-6',
    childDropdown: 'p-2 text-right text-gray-950',
  },
});

export default FloatingButtonStyles;
