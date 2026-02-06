import { t } from 'i18next';
import { TbLock } from 'react-icons/tb';

import { Modal } from 'components';

import { RestrictedAccessModalStyles } from './restricted-access-modal-style';

import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { UseState } from 'types';

type BlockRestrictionModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
};

const { modalErrorBody, errorIcon, errorTitle, errorDescription, errorContent } = RestrictedAccessModalStyles();

function RestrictedAccessModal(props: BlockRestrictionModalProps) {
  const { open, setOpen } = props;

  const onClosed = () => {
    setOpen(false);
  };

  const onSubmit = async ({ onFailedCallback }: ModalOnOkProps) => {
    onFailedCallback();
    setOpen(false);
  };

  return (
    <Modal
      variant="info"
      open={open}
      setOpen={setOpen}
      onOk={onSubmit}
      onClose={onClosed}
      okButtonContent={t('components.restricted-access-modal.button')}
      hideCloseButton>
      <div className={modalErrorBody()}>
        <TbLock className={errorIcon()} />

        <div className={errorContent()}>
          <p className={errorTitle()}>{t('components.restricted-access-modal.title')}</p>

          <p className={errorDescription()}>{t('components.restricted-access-modal.description')}</p>
        </div>
      </div>
    </Modal>
  );
}

export default RestrictedAccessModal;
