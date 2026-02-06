import type { ForwardedRef } from 'react';

import { withMemoization } from 'utils';

import { alertIcons } from './alert-data';
import AlertStyles from './alert-styles';

import type { AlertProps } from './alert-types';

const { root, children: childrenStyle, icon } = AlertStyles();

function Component(props: AlertProps, ref: ForwardedRef<HTMLDivElement>) {
  const { content, className, endAdornment, startAdornment, variant = 'info', children = content, ...restOfProps } = props;

  const CustomIcon = alertIcons[variant];

  return (
    <div className={root({ className, variant })} {...restOfProps} ref={ref}>
      {startAdornment || <CustomIcon className={icon({ variant })} />}

      <div className={childrenStyle()}>{children}</div>

      {endAdornment}
    </div>
  );
}

const Alert = withMemoization({ Component, watchedProps: ['className', 'children', 'content', 'variant'] });

export default Alert;
