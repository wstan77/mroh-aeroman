import { tv } from 'utils';

const breadcrumbsStyle = tv({
  slots: {
    breadcrumbItem: 'text-caption-regular capitalize text-[#667085]',
    breadcrumbSpace: 'mx-2',
    container: 'flex list-none flex-wrap',
    navbar: 'py-2',
  },
  variants: {
    isLast: {
      true: {
        breadcrumbItem: 'text-caption-semibold text-cardinal-600',
      },
    },
    defaultFormmat: {
      true: {
        breadcrumbItem: 'normal-case',
      },
    },
  },
});

export default breadcrumbsStyle;
