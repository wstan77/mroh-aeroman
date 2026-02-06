import { LuCalendar, LuX } from 'react-icons/lu';

import Button from 'components/button';
import { isEmpty } from 'utils';

import DatePickerInputStyles from './date-input-picker-style';

import type { DatePickerType, DatePickerValue } from '@mantine/dates';

type DatePickerRightSectionMakerProps<T extends DatePickerType> = {
  clearable?: boolean;
  type: T;
  value: DatePickerValue<T>;
  clearValue: () => void;
};

const { icon } = DatePickerInputStyles();

function DatePickerRightSectionMaker<T extends DatePickerType>({
  clearValue,
  clearable,
  type,
  value,
}: DatePickerRightSectionMakerProps<T>) {
  const Icon = <LuCalendar className={icon()} />;

  if (!clearable) {
    return Icon;
  }

  if (type === 'default' && !value) {
    return Icon;
  }

  if (type === 'range' && isEmpty(value)) {
    return Icon;
  }

  if (type === 'multiple' && isEmpty(value)) {
    return Icon;
  }

  return (
    <Button variant="icon-secondary" className="p-0" no-outlined onClick={clearValue}>
      <LuX className={icon()} />
    </Button>
  );
}

export default DatePickerRightSectionMaker;
