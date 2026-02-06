import type { DatesRangeValue, DateValue } from '@mantine/dates';
import type { ButtonProps, DateInputPickerProps, InputProps } from 'components';

export type RightSectionItem =
  | {
      type: 'download';
      ButtonProps?: ButtonProps & {
        path: string;
        searchText: string;
        filename: string;
        searchDate?: string;
        disabled?: boolean;
      };
    }
  | {
      type: 'create';
      ButtonProps?: ButtonProps;
    }
  | {
      type: 'delete';
      ButtonProps?: ButtonProps;
    }
  | {
      type: 'custom';
      component: React.ReactNode;
    };
type SearchSectionBaseProps = {
  setSearchValue?: (value: string) => void;
  rightSection?: RightSectionItem[];
  SearchProps?: Omit<InputProps, 'value' | 'onChange'>;
  DateProps?: Omit<DateInputPickerProps, 'onChange'>;
};

export type SearchSectionProps =
  | (SearchSectionBaseProps & {
      dateInputType?: 'year' | 'month' | 'day';
      setDate: (date: DateValue | DatesRangeValue | Date[]) => void;
    })
  | (SearchSectionBaseProps & {
      dateInputType?: undefined;
      setDate?: undefined;
    });

export enum DownloadTypes {
  EXCEL = 'EXCEL',
  CSV = 'CSV',
}
