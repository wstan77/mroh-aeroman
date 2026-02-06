import { tv } from 'utils';

export const TypeOfRevisionStyles = tv({
  slots: {
    table: 'w-full',
    headerContainer: 'flex w-full justify-between',
    actionsContainer: 'flex gap-3',
    menuItem: 'rounded-none py-3.5 text-body-xs-regular text-gray-950',
    excelMenuItem: 'border-b border-solid border-gray-200',
  },
});
