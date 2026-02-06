import type { HTMLAttributes, ReactNode } from 'react';

import type ModalStyles from './modal-styles';
import type { UseState } from 'types';
import type { VariantProps } from 'utils';

export type ModalOnOkProps = {
  onFailedCallback: () => void;
  onSuccessCallback: () => void;
};

export type ModalProps = VariantProps<typeof ModalStyles> & {
  logo?: ReactNode;
  title?: ReactNode;
  subTitle?: ReactNode;
  footerStyle?: string;
  content?: ReactNode;
  okButtonContent?: ReactNode;
  cancelButtonContent?: ReactNode;
  transitionDuration?: number;
  hideCloseButton?: boolean;
  disableCloseOnEscape?: boolean;
  disableCloseOnBackdrop?: boolean;
  disableFooterButtons?: boolean;
  disablePortal?: boolean;
  disableOnOkButton?: boolean;
  allowOnClose?: boolean;
  setOpen?: UseState<boolean>;
  onClose?: () => void;
  onCancel?: () => void;
  onOk?: (props: ModalOnOkProps) => void;
} & Omit<HTMLAttributes<HTMLDialogElement>, 'title' | 'content'>;
