import { tv } from 'utils';

const breadcrumbsStyle = tv({
  slots: {
    icon: 'size-12 text-cardinal-600',
    container: 'flex w-full flex-col items-center justify-center space-y-4',
    containerTitle: 'text-body-xs-semibold text-[#101828]',
    containerDescription: 'w-[352px] text-center text-[14px] text-[#667085]',
  },
});

export default breadcrumbsStyle;
