import { tv } from 'utils';

const DownloadButtonStyles = tv({
  slots: {
    actionsContainer: 'flex gap-3',
    menuItem: 'rounded-none py-3.5 text-body-xs-regular text-gray-950',
    excelMenuItem: 'border-b border-solid border-gray-200',
  },
});

export default DownloadButtonStyles;
