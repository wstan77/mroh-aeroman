import { Avatar } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { LuAlertTriangle, LuLogOut } from 'react-icons/lu';

import { Button, Tooltip } from 'components';
import { useAuthStore, useModal } from 'hooks';
import { authStore } from 'store/auth';

import LogoutStyles from './logout-styles';

import type { LogoutProps } from './logout-types';

const { avatar, button, container, divider, email, info, logo, user, wrapper } = LogoutStyles();

const { setLogout } = authStore.getState();

function Logout(props: LogoutProps) {
  const { collapsed } = props;

  const { account } = useAuthStore();
  const { name, username } = account || {};

  const { modal } = useModal();
  const { t } = useTranslation();

  const onLogoutClick = () => {
    modal({
      logo: <LuAlertTriangle size={76} className={logo()} />,
      variant: 'info',
      title: t('layout.navigation.components.logout.title'),
      subTitle: t('layout.navigation.components.logout.sub-title'),
      okButtonContent: 'Yes, logout',
      disableCloseOnBackdrop: true,
      disableCloseOnEscape: true,
      blurBackdrop: true,
      onCancel: () => undefined,
      onOk: (args) => {
        setLogout('user');
        args.onSuccessCallback();
      },
    });
  };

  return (
    <div className={container()} data-collapsed={collapsed}>
      <div className={divider()} />

      <div className={wrapper()} data-collapsed={collapsed}>
        <Avatar className={avatar()} />

        {collapsed ? undefined : (
          <div className={info()}>
            <div className={user()}>{name}</div>

            <div className={email()}>{username}</div>
          </div>
        )}

        <Tooltip label={t('layout.logout.modal.cancel')} position="top">
          <Button variant="tertiary" data-collapsed={collapsed} className={button()} onClick={onLogoutClick}>
            <LuLogOut size={24} />
          </Button>
        </Tooltip>
      </div>
    </div>
  );
}

export default Logout;
