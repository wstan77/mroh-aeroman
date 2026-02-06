import { useCallback, useEffect, useRef, useState } from 'react';

import { LuX } from 'react-icons/lu';

import { Alert } from 'components';

import UseNotificationStyles from './use-notification-styles';

import type { NotificationHookProps } from './use-notification-types';

const { root, close } = UseNotificationStyles();

function NotificationHook(props: NotificationHookProps) {
  const { style, className, open: openProp, autoCloseDuration, transitionDuration = 300, onClose, ...restOfProps } = props;

  const timeout = useRef<NodeJS.Timeout | undefined>();

  const [open, setOpen] = useState(openProp);
  const [internalOpen, setInternalOpen] = useState(false);

  const onCloseClick = useCallback(() => {
    setInternalOpen(false);

    setTimeout(() => {
      onClose?.();
      setOpen?.(false);
    }, transitionDuration);
  }, [onClose, transitionDuration]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => {
        setInternalOpen(true);
      });
    }
  }, [open]);

  useEffect(() => {
    if (open && autoCloseDuration) {
      timeout.current = setTimeout(() => {
        onCloseClick();
      }, autoCloseDuration);
    }

    return () => {
      clearTimeout(timeout.current);
    };
  }, [open, autoCloseDuration, onCloseClick]);

  return open ? (
    <Alert
      className={root({ className, open: internalOpen })}
      style={{ ...style, transitionDuration: `${transitionDuration}ms` }}
      endAdornment={<LuX size={24} onClick={onCloseClick} className={close()} />}
      {...restOfProps}
    />
  ) : undefined;
}

export default NotificationHook;
