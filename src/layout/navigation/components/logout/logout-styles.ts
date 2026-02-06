import { tv } from 'utils';

const LogoutStyles = tv({
  slots: {
    wrapper:
      'relative flex items-center justify-center gap-3 px-7 data-[collapsed=false]:w-[312px] data-[collapsed=false]:flex-row data-[collapsed=true]:flex-col-reverse',
    container: 'relative flex flex-col gap-4',
    divider: 'mx-4 h-px bg-gray-200',
    avatar: 'size-10',
    info: 'flex max-w-40 flex-col',
    user: 'truncate text-body-s-semibold leading-5',
    email: 'truncate text-caption-regular leading-5',
    button: 'outline-0',
    logo: 'stroke-cardinal-600',
  },
});

export default LogoutStyles;
