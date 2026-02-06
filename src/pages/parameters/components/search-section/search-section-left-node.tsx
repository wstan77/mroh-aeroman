import { useState } from 'react';
import type { ChangeEvent } from 'react';

import { LuSearch } from 'react-icons/lu';

import { Input, MonthInputPickerBase, YearInputPickerBase } from 'components';
import DateInputPickerBase from 'components/datepicker/date-input-picker';
import { useDebounce } from 'hooks';

import SearchSectionStyles from './search-section-styles';

import type { DatesRangeValue, DateValue } from '@mantine/dates';
import type { DateInputPickerProps, InputProps, MonthInputPickerProps, YearInputPickerProps } from 'components';

type SearchSectionLeftNodeProps = {
  setDate?: (date: DateValue | DatesRangeValue | Date[]) => void;
  setSearchValue?: (value: string) => void;
  SearchProps?: Omit<InputProps, 'value' | 'onChange'>;
  DateProps?: Omit<YearInputPickerProps | MonthInputPickerProps | DateInputPickerProps, 'onChange'>;
  dateInputType?: 'year' | 'month' | 'day';
};

const { search, dateInput } = SearchSectionStyles();

function DateInput({
  dateInputType,
  DateProps,
  setDate,
}: {
  dateInputType: 'year' | 'month' | 'day';
  DateProps?: Omit<MonthInputPickerProps | DateInputPickerProps, 'onChange'>;
  setDate: (date: DateValue | DatesRangeValue | Date[]) => void;
}) {
  switch (dateInputType) {
    case 'year': {
      const internalprops = DateProps as YearInputPickerProps;

      return (
        <YearInputPickerBase
          clearable
          {...internalprops}
          onChange={setDate}
          className={dateInput({ className: DateProps?.className })}
        />
      );
    }

    case 'month': {
      const internalprops = DateProps as MonthInputPickerProps;

      return (
        <MonthInputPickerBase
          clearable
          {...internalprops}
          onChange={setDate}
          className={dateInput({ className: DateProps?.className })}
        />
      );
    }

    case 'day': {
      const internalprops = DateProps as DateInputPickerProps;

      return (
        <DateInputPickerBase
          clearable
          {...internalprops}
          onChange={setDate}
          className={dateInput({ className: DateProps?.className })}
        />
      );
    }

    default: {
      return null;
    }
  }
}

function SearchSectionLeftNode(props: SearchSectionLeftNodeProps) {
  const { setDate, setSearchValue, DateProps, SearchProps, dateInputType = 'month' } = props;

  const [value, setValue] = useState('');

  const conditionalSetSearchValue = setSearchValue || (() => undefined);

  const debouncedSetSearchValue = useDebounce(conditionalSetSearchValue, 500);

  const onSearchChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = event.target.value;

    setValue(newValue);
    debouncedSetSearchValue(newValue);
  };

  return (
    <div className="flex gap-4">
      {setDate ? <DateInput dateInputType={dateInputType} DateProps={DateProps} setDate={setDate} /> : undefined}

      {setSearchValue ? (
        <Input
          startAdornment={<LuSearch />}
          value={value}
          onChange={onSearchChange}
          inputContainerProps={{ className: search() }}
          {...SearchProps}
        />
      ) : undefined}
    </div>
  );
}

export default SearchSectionLeftNode;
