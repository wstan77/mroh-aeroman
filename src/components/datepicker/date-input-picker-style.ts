import { tv } from 'utils';

const DatePickerInputStyles = tv({
  slots: {
    root: ['group flex flex-col'],
    inputWrapper: ['mb-1', 'data-[disabled=true]:opacity-50'],
    label: [
      'absolute -top-2 left-3 z-[1] px-1',
      'text-[12px] leading-none text-gray-500',
      'bg-[linear-gradient(transparent_0.4rem,white_0.4rem)]',
      'group-data-[error=true]:text-cardinal-500',
      'data-[disabled=true]:text-opacity-50',
    ],
    input: [
      'rounded-lg border-gray-400',
      'data-[error=true]:border-cardinal-500 data-[error=true]:text-cardinal-500',
      'aria-expanded:border-gray-600',
      'focus-visible:ring-1 focus-visible:ring-gray-950',
      'text-body-xs-regular placeholder:text-body-xs-regular',
    ],
    placeholderStyle: ['text-gray-400', 'data-[error=true]:text-cardinal-500'],
    error: ['text-start text-body-xxs-regular', 'text-cardinal-500'],
    calendarHeaderLevel: ['hover:bg-gray-100'],
    calendarHeaderControl: ['hover:bg-gray-100'],
    day: [
      'text-gray-800',
      'hover:bg-gray-100 disabled:bg-transparent',
      'data-[selected=true]:data-[weekend=true]:text-white data-[weekend=true]:text-gray-800',
      'data-[first-in-range=true]:bg-cardinal-500 data-[in-range=true]:bg-cardinal-50 data-[last-in-range=true]:bg-cardinal-500',
      'data-[selected=true]:bg-cardinal-500 data-[selected=true]:text-white',
    ],
    calendarHeaderControlIcon: '',
    icon: 'size-6 text-gray-950 group-data-[error=true]:text-cardinal-500',
  },
  variants: {
    size: {
      sm: {
        input: 'px-3.5 py-2',
      },
      md: {
        input: 'px-3.5 py-3',
      },
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

export default DatePickerInputStyles;
