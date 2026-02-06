import { useState } from 'react';

import { t } from 'i18next';
import { LuFileX2 } from 'react-icons/lu';
import { VscError } from 'react-icons/vsc';

import { Modal } from 'components';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { useNotification, useReactMutate } from 'hooks';

import { ENDPOINTS } from '../../../../constants';

import { HeatMapModalStyles } from './heat-map-styles';

import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { UseState } from 'types';

type HeatMapDeleteModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  heatMapIds: string[];
};

const { modalErrorBody, errorIcon, errorTitle, errorSubtitle, errorContent } = HeatMapModalStyles();

function HeatMapDeleteModal(props: HeatMapDeleteModalProps) {
  const [error, setError] = useState<null | string>(null);
  const { open, setOpen, invalidate, heatMapIds } = props;

  const { mutate } = useReactMutate();
  const { notification } = useNotification();

  const onSubmit = async ({ onFailedCallback, onSuccessCallback }: ModalOnOkProps) => {
    mutate(
      {
        url: ENDPOINTS.PARAMETERS.HEAT_MAP.DELETE,
        method: 'PUT',
        json: { heatMapIds },
      },
      {
        onSettled: (response) => {
          if (response?.error) {
            setError(response?.error?.message);
            onFailedCallback();
          } else {
            setError(null);

            notification({
              variant: 'success',
              content: t('pages.parameters.heat-map-deleted'),
              autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
            });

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

          <p className={errorSubtitle()}>{`${error || t('pages.parameters.delete-modal-error')}`}</p>
        </div>
      </div>
    </Modal>
  );
}

export default HeatMapDeleteModal;
