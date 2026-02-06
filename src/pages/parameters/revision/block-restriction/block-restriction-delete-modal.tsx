import { useState } from 'react';
import type { ReactNode } from 'react';

import { t } from 'i18next';
import { LuFileX2 } from 'react-icons/lu';
import { VscError } from 'react-icons/vsc';

import { Modal } from 'components';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { useNotification, useReactMutate } from 'hooks';

import { ENDPOINTS } from '../../../../constants';

import { BlockRestrictionModalStyles } from './block-restriction-styles';

import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { UseState } from 'types';

type BlockRestrictionModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  blockRestrictionIds: string[];
  selectedLine: string;
};

const { modalErrorBody, errorIcon, errorTitle, errorSubtitle, errorContent } = BlockRestrictionModalStyles();

function BlockRestrictionDeleteModal(props: BlockRestrictionModalProps) {
  const [error, setError] = useState<null | string>(null);
  const { open, setOpen, invalidate, blockRestrictionIds, selectedLine } = props;

  const { mutate } = useReactMutate();
  const { notification } = useNotification();

  const successMessage: ReactNode = (
    <span>
      {`${t('pages.parameters.block-restriction-parameters.title')} :`}

      <br />

      <strong>{selectedLine}</strong>

      {t('pages.parameters.block-restriction-parameters.delete')}
    </span>
  );

  const onSubmit = async ({ onFailedCallback, onSuccessCallback }: ModalOnOkProps) => {
    mutate(
      {
        url: ENDPOINTS.PARAMETERS.BLOCK_RESTRICTION.DELETE,
        method: 'PUT',
        json: { blockRestrictionIds },
      },
      {
        onSettled: (response) => {
          if (response?.error) {
            setError(response?.error?.message);
            onFailedCallback();
          } else {
            notification({ variant: 'success', content: successMessage, autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT });
            onSuccessCallback();
            invalidate();
          }
        },
      },
    );
  };

  const onClosed = () => {
    setOpen(false);
    setError(null);
  };

  return (
    <Modal
      variant="info"
      open={open}
      setOpen={setOpen}
      onOk={onSubmit}
      onCancel={onClosed}
      onClose={onClosed}
      okButtonContent={error ? t('pages.parameters.retry') : t('pages.parameters.yes-delete-it')}
      hideCloseButton>
      <div className={modalErrorBody()}>
        {error ? <VscError className={errorIcon()} /> : <LuFileX2 className={errorIcon()} />}

        <div className={errorContent()}>
          <p className={errorTitle()}>
            {`${error ? t('pages.parameters.unable-to-delete') : t('pages.parameters.delete-modal-title')}`}
          </p>

          <p className={errorSubtitle()}>
            <p className={errorSubtitle()}>{`${error || t('pages.parameters.delete-modal-error')}`}</p>
          </p>
        </div>
      </div>
    </Modal>
  );
}

export default BlockRestrictionDeleteModal;
