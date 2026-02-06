import { useEffect, useState } from 'react';

import { Box } from '@mantine/core';
import { LuChevronLeft } from 'react-icons/lu';
import { useLocation, useNavigate } from 'react-router-dom';

import { Images } from 'assets';
import { Link } from 'components';
import { ROUTES } from 'constants/routes';
import { initialRevisionFormState } from 'pages/home/components/revision-modal/revision-modal-data';
import { isTouchDisplay } from 'utils';

import RevisionModal from '../../pages/home/components/revision-modal';

import { Logout, NavigationCollapse } from './components';
import Menu from './navigation-data';
import Styles from './navigation-styles';

import type { RevisionFormState } from '../../pages/home/components/revision-modal/revision-modal-types.ts';
import type { Revision } from '../../types';
import type { NavigationProps } from './navigation-types';

function Navigation(props: NavigationProps) {
  const { collapsed, setCollapsed } = props;

  const navigate = useNavigate();
  const location = useLocation();
  const [modalOpen, setModalOpen] = useState(false);
  const [formState, setFormState] = useState<RevisionFormState>(initialRevisionFormState);

  const { logoCollapsed, logoExpanded, logo, nav, link, items, arrow, arrowContainer } = Styles();

  const onLogoClick = () => {
    navigate(ROUTES.HOME);
  };

  const onArrowClick = () => {
    setCollapsed((prev) => !prev);
  };

  useEffect(() => {
    if (!modalOpen) {
      setFormState(initialRevisionFormState);
    }
  }, [modalOpen]);

  const onSelectAnotherRevision = (revision?: Revision, formValues?: Record<string, string | undefined>) => {
    if (!revision) {
      return;
    }

    const year = new Date(revision.year, 0, 1);
    const revisionClosure = new Date(revision.closure);

    setFormState({
      ...formState,
      isNew: true,
      values: {
        ...formState.values,
        opCo: formValues?.opCo ?? '',
        creationMethod: 'from-existing-revision',
        fromRevision: revision.revisionName,
        revisionName: revision.revisionName,
        isOfficial: revision.official,
        closure: revisionClosure,
        week: revision.week.toString(),
        revisionType: revision.revisionTypeName,
        year,
      },
      selected: {
        ...formState.selected,
        revisionId: revision.revisionId,
        fromRevision: revision.revisionId,
        opCoId: revision.opCoId,
        revisionType: revision.revisionType,
      },
    });
  };

  const currentKey = location.pathname;

  const isActive = (path: string): boolean => {
    const parts = path
      .split('/')
      .map((part) => part.replace(/\?/, ''))
      .filter((val) => val.length > 0);

    const keys = currentKey.split('/').filter(Boolean);

    if (parts.includes('reports')) {
      const revision = keys[0] === 'revision';
      const reportName = revision ? keys[3] : keys[1];

      if (parts.length === 1) {
        return true;
      }

      return reportName === parts[1];
    }

    if (keys[0] !== parts[0]) {
      return false;
    }

    if (!parts[1]) {
      return true;
    }

    return keys[1] === parts[1];
  };

  return (
    <Box className={nav()}>
      <RevisionModal
        open={modalOpen}
        setOpen={setModalOpen}
        invalidate={() => {}}
        formState={formState}
        onSelectAnotherRevision={onSelectAnotherRevision}
      />

      <Box className={logo()} onClick={onLogoClick} data-collapsed={collapsed}>
        {collapsed ? <Images.MrohLogo className={logoCollapsed()} /> : <Images.MrohMainLogo className={logoExpanded()} />}

        {isTouchDisplay ? (
          <div className={arrowContainer()}>
            <LuChevronLeft className={arrow()} onClick={onArrowClick} style={{ rotate: collapsed ? '180deg' : '' }} />
          </div>
        ) : undefined}
      </Box>

      <Box className={items()}>
        {Menu.map((menuItem) => {
          const { url, name, icon, secondary, submenu } = menuItem;
          const active = isActive(url);

          return submenu ? (
            <NavigationCollapse key={url} menuItem={menuItem} collapsed={collapsed} active={active} checkActive={isActive} />
          ) : (
            <Link
              key={name}
              to={url}
              startAdornment={icon}
              variant={collapsed ? 'collapsed' : 'default'}
              className={link({ secondary: !secondary })}
              onClick={(evt) => {
                if (url === ROUTES.CREATE_NEW_REVISION) {
                  evt.preventDefault();
                  setModalOpen(true);
                }
              }}
              data-active={active}>
              {name}
            </Link>
          );
        })}
      </Box>

      <Logout collapsed={collapsed} />
    </Box>
  );
}

export default Navigation;
