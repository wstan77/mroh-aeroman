import { useEffect, useState } from 'react';

import { Input, Popover } from '@mantine/core';
import { MonthPicker } from '@mantine/dates';
import dayjs from 'dayjs';
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io';

import { FORMATS } from '../../constants';

import monthInputPickerStyles from './multiple-month-picker-styles';

interface MultipleMonthPickerProps {
  months: 12 | 24 | 36;
  initialMonth?: Date;
  setCurrentDate: (value: Date) => void;
}

function getEndMonth(start: Date, months: number) {
  return dayjs(start).add(months, 'month').toDate();
}

function ForwardButton({ onClick }: { onClick: (e: React.MouseEvent) => void }) {
  return (
    <button
      type="button"
      className="pointer-events-auto mt-xxxs p-1 text-[20px] text-gray-900"
      onClick={onClick}
      name="forward"
      aria-label="forward">
      <IoIosArrowForward />
    </button>
  );
}

function BackwardButton({ onClick }: { onClick: (e: React.MouseEvent) => void }) {
  return (
    <button
      type="button"
      className="pointer-events-auto mt-xxxs p-1 text-[20px] text-gray-900"
      onClick={onClick}
      name="backward"
      aria-label="backward">
      <IoIosArrowBack />
    </button>
  );
}

const { calendarHeaderControl, calendarHeaderLevel, calendarHeaderControlIcon, month, inputWrapper } = monthInputPickerStyles();

const defaultInitialMonth = new Date(new Date().getFullYear(), 0, 1);

const MultipleMonthPicker: React.FC<MultipleMonthPickerProps> = ({
  months = 12,
  initialMonth = defaultInitialMonth,
  setCurrentDate,
}) => {
  const [startMonth, setStartMonth] = useState<Date>(initialMonth);

  const endMonth = getEndMonth(startMonth, months - 1);

  useEffect(() => {
    setStartMonth(initialMonth);
  }, [initialMonth]);

  const handleForwardClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setStartMonth((prev) => dayjs(prev).add(12, 'month').toDate());
    setCurrentDate(dayjs(startMonth).add(12, 'month').toDate());
  };

  const handleBackwardClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setStartMonth((prev) => dayjs(prev).subtract(12, 'month').toDate());
    setCurrentDate(dayjs(startMonth).subtract(12, 'month').toDate());
  };

  const handleOnChangeMonth = (value: Date) => {
    setStartMonth(value);
    setCurrentDate(value);
  };

  return (
    <Popover position="bottom" withArrow shadow="md">
      <Popover.Target>
        <Input
          rightSection={<ForwardButton onClick={handleForwardClick} />}
          leftSection={<BackwardButton onClick={handleBackwardClick} />}
          component="button"
          classNames={{
            wrapper: inputWrapper(),
            input: 'rounded-full text-body-xl-semibold leading-[22px] text-gray-900 h-[32px] p-0',
          }}>
          {`${dayjs(startMonth).format(FORMATS.DATE.YEAR_SHORT_MONTH_FORMAT)} - ${dayjs(endMonth).format(FORMATS.DATE.YEAR_SHORT_MONTH_FORMAT)}`}
        </Input>
      </Popover.Target>

      <Popover.Dropdown>
        <MonthPicker
          value={startMonth}
          onChange={(value) => value && handleOnChangeMonth(value)}
          classNames={{
            calendarHeaderLevel: calendarHeaderLevel(),
            calendarHeaderControl: calendarHeaderControl(),
            calendarHeaderControlIcon: calendarHeaderControlIcon(),
            monthsListControl: month(),
          }}
        />
      </Popover.Dropdown>
    </Popover>
  );
};

export default MultipleMonthPicker;
