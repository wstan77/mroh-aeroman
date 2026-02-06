import { tv } from 'utils';

const UploadBatchStyles = tv({
  slots: {
    container: 'flex flex-col gap-3',
    templateContainer: 'flex flex-col items-start gap-3',
    titles: 'text-body-xs-semibold text-gray-950',
    description: '-mt-4 text-body-xs-regular text-gray-600',
    uploadContainer: 'flex flex-col items-start gap-3',
    errorsContainer: 'flex max-h-52 flex-col items-start gap-3 [&>div]:overflow-hidden',
    errorsText: 'text-body-xs-semibold text-gray-950',
  },
});

export const UploadBatchCellStyles = tv({
  slots: {
    container: 'flex items-center justify-start gap-1.5',
    icon: 'size-4 shrink-0 text-cardinal-600',
    text: 'break-all data-[error=true]:text-cardinal-600',
  },
});

export default UploadBatchStyles;
