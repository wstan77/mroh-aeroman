import DatePickerInputStyles from 'components/datepicker/date-input-picker-style';
import { tv } from 'utils';

const yearInputPickerStyles = tv({
  extend: DatePickerInputStyles,
  slots: {
    year: [
      'text-gray-800',
      'hover:bg-gray-100',
      'data-[first-in-range=true]:bg-cardinal-600 data-[in-range=true]:bg-cardinal-50 data-[last-in-range=true]:bg-cardinal-600',
      'data-[selected=true]:bg-cardinal-600 data-[selected=true]:text-white',
    ],
  },
});

export default yearInputPickerStyles;
