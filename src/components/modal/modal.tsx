import { useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import type { ForwardedRef, KeyboardEvent, MouseEvent } from 'react';

import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { LuX } from 'react-icons/lu';

import { withForwardRef, withMemoization } from 'utils';

import { Button } from '../button';

import ModalStyles from './modal-styles';

import type { ModalProps } from './modal-types';

const Base = withForwardRef((props: ModalProps, ref: ForwardedRef<HTMLDialogElement>) => {
  const { t } = useTranslation();

  const {
    open,
    logo,
    title,
    style,
    content,
    subTitle,
    className,
    fullScreen,
    footerStyle,
    footerAlign,
    blurBackdrop,
    id: idByProps,
    hideCloseButton,
    variant = 'info',
    children = content,
    transparentBackground,
    disableCloseOnBackdrop = true,
    disableCloseOnEscape,
    disableFooterButtons,
    disableOnOkButton = false,
    okButtonContent = t('components.modal.confirm'),
    cancelButtonContent = t('components.modal.cancel'),
    transitionDuration = 300,
    allowOnClose = false,
    onOk,
    onClose,
    onCancel,
    setOpen,
    ...restOfProps
  } = props;

  const [loading, setLoading] = useState(false);
  const [internalOpen, setInternalOpen] = useState(false);

  const rootRef = useRef<HTMLDialogElement>(null);

  const idByUseId = useId().replaceAll(/\W+/g, '');
  const id = `modal-${idByProps || idByUseId}`;

  const {
    root,
    container,
    body,
    footer,
    okButton,
    cancelButton,
    closeButton,
    logo: logoStyle,
    title: titleStyle,
    subTitle: subTitleStyle,
  } = ModalStyles({ open: internalOpen, blurBackdrop, fullScreen, footerAlign, variant, transparentBackground });

  const onCloseClick = () => {
    if (disableOnOkButton && !allowOnClose) {
      return;
    }

    setInternalOpen(false);

    setTimeout(() => {
      onClose?.();
      setOpen?.(false);
    }, transitionDuration);
  };

  const onCancelClick = () => {
    onCancel?.();
    onCloseClick();
  };

  const onOkClick = () => {
    if (onOk) {
      setLoading(true);

      onOk({
        onFailedCallback: () => {
          setLoading(false);
        },
        onSuccessCallback: () => {
          setLoading(false);
          onCloseClick();
        },
      });
    } else {
      onCloseClick();
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    restOfProps?.onKeyDown?.(event);

    if (!disableCloseOnEscape && event.key === 'Escape') {
      onCloseClick();
    }
  };

  const onClick = (event: MouseEvent<HTMLDialogElement>) => {
    restOfProps?.onClick?.(event);

    const target = event?.target as HTMLElement;
    const currentTarget = event?.currentTarget;

    if (!disableCloseOnBackdrop && target?.tagName === 'DIALOG' && target?.id === currentTarget?.id) {
      onCloseClick();
    }
  };

  useImperativeHandle(ref, () => rootRef.current as HTMLDialogElement, []);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => {
        setInternalOpen(true);
        rootRef.current?.focus();
      });
    }
  }, [open]);

  return open ? (
    <dialog
      {...restOfProps}
      id={id}
      style={{ ...style, transitionDuration: `${transitionDuration}ms` }}
      className={root()}
      open={open}
      role="dialog"
      onKeyDown={onKeyDown}
      onClick={onClick}
      ref={rootRef}>
      <div className={container({ className })}>
        {hideCloseButton ? undefined : (
          <Button onClick={onCloseClick} variant="icon-light" size="small" className={closeButton()} no-outlined>
            <LuX size={24} />
          </Button>
        )}

        {logo ? <div className={logoStyle()}>{logo}</div> : undefined}

        {title ? <div className={titleStyle()}>{title}</div> : undefined}

        {subTitle ? <div className={subTitleStyle()}>{subTitle}</div> : undefined}

        {children ? <div className={body()}>{children}</div> : undefined}

        {disableFooterButtons ? undefined : (
          <div className={`${footer()} ${footerStyle}`}>
            {onCancel ? (
              <Button
                onClick={onCancelClick}
                className={cancelButton()}
                variant="secondary"
                disabled={disableOnOkButton && !allowOnClose}>
                {cancelButtonContent}
              </Button>
            ) : undefined}

            <Button onClick={onOkClick} className={okButton()} loading={loading} variant="primary" disabled={disableOnOkButton}>
              {okButtonContent}
            </Button>
          </div>
        )}
      </div>
    </dialog>
  ) : undefined;
});

function Component(props: ModalProps, ref: ForwardedRef<HTMLDialogElement>) {
  const { disablePortal, ...restOfProps } = props;

  return disablePortal ? <Base {...restOfProps} ref={ref} /> : createPortal(<Base {...restOfProps} ref={ref} />, document.body);
}

const Modal = withMemoization({ Component, watchedProps: ['open', 'okButtonContent', 'children', 'title'] });

export default Modal;
