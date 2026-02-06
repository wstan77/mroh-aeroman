import dayjs from 'dayjs';
import { t } from 'i18next';

import { DATE } from 'constants/formats';

import type { HolidayFormState } from './holiday-types';
import type { ColumnDef } from '@tanstack/react-table';
import type { Holiday } from 'types';

export const holidayColumns: ColumnDef<Holiday>[] = [
  {
    id: 'customerName',
    header: t('pages.parameters.holiday.table.headers.customer'),
    accessorFn: (row) => row.customerName,
  },
  {
    id: 'holidayName',
    header: t('pages.parameters.holiday.table.headers.holiday-name'),
    accessorFn: (row) => row.holidayName,
  },
  {
    id: 'date',
    header: t('pages.parameters.holiday.table.headers.date'),
    accessorFn: (row) => dayjs(row.date).format(DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH),
  },
  {
    id: 'dailyWorkAllocation',
    header: t('pages.parameters.holiday.table.headers.daily-work'),
    accessorFn: (row) => `${row.dailyWorkAllocation}%`,
  },
  {
    id: 'active',
    header: t('pages.parameters.holiday.table.headers.active'),
    accessorFn: (row) => row.active,
    cell: ({ row }) => (row.original.active ? t('texts.yes') : t('texts.no')),
  },
];

export const holidayInitialFormstate: HolidayFormState = {
  isNew: true,
  selectedHoliday: undefined,
  values: {
    customerId: '',
    holidayName: '',
    active: '',
    dates: [],
  },
};
