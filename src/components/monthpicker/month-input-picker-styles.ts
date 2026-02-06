import DatePickerInputStyles from 'components/datepicker/date-input-picker-style';
import { tv } from 'utils';

const monthInputPickerStyles = tv({
  extend: DatePickerInputStyles,
  slots: {
    month: [
      'text-gray-800',
      'hover:bg-gray-100',
      'data-[selected=true]:data-[weekend=true]:text-white data-[weekend=true]:text-gray-800',
      'data-[first-in-range=true]:bg-cardinal-600 data-[in-range=true]:bg-cardinal-50 data-[last-in-range=true]:bg-cardinal-600',
      'data-[selected=true]:bg-cardinal-600 data-[selected=true]:text-white',
    ],
  },
});

export default monthInputPickerStyles;
