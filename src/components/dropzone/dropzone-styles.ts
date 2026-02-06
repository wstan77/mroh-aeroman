import { tv } from 'utils';

const dropzoneStyles = tv({
  slots: {
    container:
      'flex w-full flex-col gap-4 rounded-lg border border-dashed border-gray-400 p-4 py-6 hover:bg-neutral-200 hover:shadow-md data-[dropactive=true]:gap-0 data-[dragaccept=true]:border-success-600 data-[dragreject=true]:border-cardinal-600 data-[dragaccept=true]:bg-success-50 data-[dragreject=true]:bg-cardinal-50',
    iconContainer: 'flex flex-col items-center justify-center',
    icon: 'size-14 stroke-[1.5] data-[dragreject=true]:stroke-cardinal-600 [&_path]:data-[dragaccept=true]:stroke-success-600 [&_path]:data-[dragreject=true]:stroke-cardinal-600',
    closeIcon: 'ml-1 mt-[3px] size-5 stroke-cardinal-600 stroke-[1.5] text-cardinal-600',
    messageContainer:
      'flex items-center justify-center gap-1 text-caption-regular text-gray-950 data-[dragreject=true]:text-cardinal-600',
    browseButton: 'text-body-xs-bold underline',
    subtitle: 'text-[14px] text-gray-950',
    neutralIcon: 'ml-1 mt-[3px] size-5 stroke-gray-950 stroke-[1.5] text-gray-950',
  },
});

export default dropzoneStyles;
