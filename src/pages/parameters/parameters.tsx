import { useEffect, useState } from 'react';

import { t } from 'i18next';
import { useNavigate } from 'react-router-dom';

import { Breadcrumbs, Tabs } from 'components';
import { REVISIONS } from 'constants/endpoints';
import ROUTES, { HOME, PARAMETERS, REVISION } from 'constants/routes';
import { useReactQuery } from 'hooks';
import { revisionsStore } from 'store';

import { tabsGeneralParametersHeaders } from './parameters-data';
import ParametersStyles, { container } from './parameters-styles';

import type { Revision } from 'types';

const { title, tabsContainer } = ParametersStyles();

const generalParametersBreadCrumbPath: { [key: string]: string }[] = [{ [HOME]: 'Home' }, { [PARAMETERS]: 'Parameters' }];

function Parameters() {
  const {
    currentTab,
    currentSubmenuTab,
    selectedRevision,
    revisionCode,
    selectedRevisionId,
    setRevisionCode,
    setSelectedRevision,
    setCurrentTab,
  } = revisionsStore.getState();

  const [breadCrumbPath, setBreadCrumbPath] = useState<{ [key: string]: string }[]>([]);

  const disableTab = !selectedRevisionId ? [t('pages.parameters.revision-parameters-id')] : [];

  const navigate = useNavigate();

  const onTabChange = (tab: string | null) => {
    setCurrentTab(tab ?? t('pages.parameters.general-parameters-id'));

    if (tab === t('pages.parameters.revision-parameters-id') && selectedRevisionId !== undefined) {
      navigate(REVISION.BY_ID.PARAMETERS.replace(':revisionId', selectedRevisionId));

      return;
    }

    navigate(PARAMETERS);
  };

  const invalidRevisionFromUploadLogs = revisionCode === '' || revisionCode === undefined;

  const shouldFetchRevision = currentTab === t('pages.parameters.revision-parameters-id') && invalidRevisionFromUploadLogs;

  const { isFetching: isLoadingRevision } = useReactQuery<Revision>({
    url: REVISIONS.BY_ID.INDEX(selectedRevisionId ?? ''),
    enabled: shouldFetchRevision,
    onSuccess: (response) => {
      if (response.data) {
        setRevisionCode(response.data.revisionCode);
        setSelectedRevision(response.data.revisionName);
      }
    },
    onError: () => {
      navigate(ROUTES.UPLOADS_LOGS);
    },
  });

  useEffect(() => {
    if (!selectedRevisionId) {
      navigate(PARAMETERS);
    }
  }, [navigate, selectedRevisionId]);

  useEffect(() => {
    if (currentTab === t('pages.parameters.revision-parameters-id')) {
      const revisionParametersBreadCrumbPath: { [key: string]: string }[] = [
        { [HOME]: t('pages.parameters.home') },
        {
          [REVISION.BY_ID.INDEX.replace(':revisionId', selectedRevisionId || '')]: t('pages.parameters.revision-id', {
            revisionId: selectedRevision,
          }),
        },
        {
          [REVISION.BY_ID.PARAMETERS.replace(':revisionId', selectedRevisionId || '')]: t(
            'pages.parameters.revision-parameters-id',
          ),
        },
      ];

      setBreadCrumbPath(revisionParametersBreadCrumbPath);
    } else {
      setBreadCrumbPath(generalParametersBreadCrumbPath);
    }
  }, [currentTab, selectedRevision, selectedRevisionId]);

  return (
    <div className={container({ blurred: isLoadingRevision })}>
      <Breadcrumbs manualPaths={breadCrumbPath} defaultFormmat />

      <div className={tabsContainer()}>
        <h1 className={title()}>{t('pages.parameters.title')}</h1>

        <Tabs
          onChange={onTabChange}
          defaultValue={currentTab || t('pages.parameters.general-parameters-id')}
          tabs={tabsGeneralParametersHeaders(currentSubmenuTab)}
          disableTabs={disableTab}
        />
      </div>
    </div>
  );
}

export default Parameters;
