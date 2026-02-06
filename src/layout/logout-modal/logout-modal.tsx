import { useCallback, useEffect, useState } from 'react';

import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';

import { Images } from 'assets';
import { Loader, Modal } from 'components';
import { useModal } from 'hooks';
import { broadcaster } from 'services';
import { storage } from 'services/storage/storage';
import { authStore, systemStore } from 'store';

import { DEFAULT } from '../../constants';
import { LOGIN } from '../../constants/routes';

import LogoutModalStyles from './logout-modal-styles';

import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { LogoutReason } from 'types/stream';

const { setActivity } = systemStore.getState();
const { setLogout } = authStore.getState();
const { LOGOUT_WARNING, SESSION } = DEFAULT.TIMEOUT;

function handleSessionExtend(props: ModalOnOkProps) {
  const { onSuccessCallback } = props;

  setActivity('session-extend');
  onSuccessCallback();
}

const { content, title, titleContainer } = LogoutModalStyles();

async function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    const timerId = setTimeout(() => {
      resolve();
      clearTimeout(timerId);
    }, ms);
  });
}

function getRemainingTime(): number {
  const remaining = storage.getLastActivity() + SESSION - dayjs().unix();

  return Math.max(0, remaining);
}

function LogoutModal() {
  const { t } = useTranslation();
  const { modal } = useModal();
  const navigate = useNavigate();
  const location = useLocation();
  const [timer, setTimer] = useState(getRemainingTime);
  const [isLeader, setIsLeader] = useState(broadcaster.isLeader());
  const open = isLeader && timer <= LOGOUT_WARNING;

  const openModal = useCallback(() => {
    modal({
      title: <img src={Images.mrohMainLogo} alt="Logo" className="h-16 w-[8.25rem]" />,

      content: (
        <div className={titleContainer()}>
          <h5 className={title()}>{t('layout.session-expired.modal.title')}</h5>

          <p className={content()}>{t('layout.session-expired.modal.content')}</p>
        </div>
      ),
      okButtonContent: t('layout.session-expired.modal.confirm'),
      disableCloseOnBackdrop: true,
      disableCloseOnEscape: true,
      hideCloseButton: true,
      onOk: ({ onSuccessCallback }) => {
        onSuccessCallback();

        if (location.pathname !== LOGIN) {
          navigate(LOGIN);
        }
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modal, t]);

  const logout = useCallback(
    (reason: LogoutReason) => {
      let delayTime = 0;

      setTimer(0);

      if (reason === 'timeout') {
        delayTime = 250;
        openModal();
      }

      // delay to ensure modal is open before logging out
      delay(delayTime)
        .then(() => setLogout(reason))
        .then(() => delay(250))
        // Ensure the navigation happens after logout is processed
        .then(() => navigate(LOGIN))
        .catch(console.error);
    },
    [navigate, openModal],
  );

  const checkLogout = useCallback(() => {
    const remaining = getRemainingTime();

    if (remaining > 0) {
      setTimer(remaining);

      return;
    }

    logout('timeout');
  }, [logout]);

  useEffect(() => {
    const streamUnsubscribe = broadcaster.subscribe((evt) => {
      switch (evt.type) {
        case 'sync': {
          setIsLeader(broadcaster.sourceId === evt.tabId);

          break;
        }

        case 'refresh': {
          checkLogout();

          break;
        }

        case 'logout': {
          logout(evt.reason);
          break;
        }
      }
    });

    checkLogout();

    return streamUnsubscribe;
  }, [checkLogout, logout]);

  return (
    <Modal
      variant="info"
      disableCloseOnEscape
      disableCloseOnBackdrop
      hideCloseButton
      open={open}
      cancelButtonContent={t('layout.logout.modal.cancel')}
      onCancel={() => logout('user')}
      okButtonContent={t('layout.logout.modal.confirm')}
      onOk={handleSessionExtend}>
      <div className={titleContainer()}>
        <Loader value={timer} maxValue={LOGOUT_WARNING} size={64} strokeWidth={1.5} suffix="s" />

        <h5 className={title()}>{t('layout.logout.modal.title')}</h5>
      </div>

      <p className={content()}>{t('layout.logout.modal.content')}</p>
    </Modal>
  );
}

export default LogoutModal;
