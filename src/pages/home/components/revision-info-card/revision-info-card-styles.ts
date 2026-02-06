import { tv } from 'tailwind-variants';

const RevisionInfoCardStyles = tv({
  slots: {
    container:
      'container flex h-[50px] max-w-[600px] items-center justify-center gap-6 rounded-[9px] border-2 border-gray-200 bg-white px-6 py-1.5',
    banner: 'h-[39px]',
    contentContainer: 'flex size-full flex-col items-start justify-center border-l-2 border-gray-200 p-3',
    title: 'text-caption-semibold',
    subtitle: 'text-body-xxs-regular',
  },
});

export default RevisionInfoCardStyles;
