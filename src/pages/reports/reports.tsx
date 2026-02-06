import { useEffect, useState } from 'react';

import { t } from 'i18next';
import { useNavigate, useParams } from 'react-router-dom';

import { Breadcrumbs, Tabs } from 'components';
import { TIME } from 'constants/default';
import { REVISIONS } from 'constants/endpoints';
import { REPORTS, REVISION } from 'constants/routes';
import { useReactQuery } from 'hooks';
import { revisionsStore } from 'store';

import BlhRevenueForecastReport from './blhs-and-forecast-report';
import BlhRevenueDatabase from './blhs-and-revenue-database';
import DuplicateEventsReport from './duplicate-events';
import { HmsReport } from './hms/hms-report';
import ReportsStyles from './reports-styles';

import type { Revision } from 'types';

const { container, headerContainer, title } = ReportsStyles();

function Reports() {
  const navigate = useNavigate();
  const { revisionId: id, report } = useParams();

  const selectedRevisionId = revisionsStore((state) => state.selectedRevisionId);
  const [breadCrumbPath, setBreadCrumbPath] = useState<{ [key: string]: string }[]>([]);

  const tabs = [
    {
      id: 'blh',
      title: t('pages.reports.type-of-report.revenue-database'),
      content: <BlhRevenueDatabase />,
    },
    {
      id: 'forecast',
      title: t('pages.reports.type-of-report.forecast-report'),
      content: <BlhRevenueForecastReport />,
    },
    {
      id: 'hms',
      title: t('pages.reports.type-of-report.hms-report'),
      content: <HmsReport />,
    },
    {
      id: 'duplicate',
      title: t('pages.reports.type-of-report.duplicate-report'),
      content: <DuplicateEventsReport />,
    },
  ];

  const currentId = report || 'blh';

  const onTabChange = (tab: string | null) => {
    const basePath = REVISION.BY_ID.REPORTS.replace(':report?', tab || currentId);

    if (selectedRevisionId) {
      navigate(basePath.replace(':revisionId', selectedRevisionId));
    } else {
      navigate(REPORTS.replace(':report?', currentId));

      setBreadCrumbPath([
        { '/': 'Home' },
        { [REPORTS]: 'Reports' },
        { '/home/reports/report': tab || t('pages.reports.type-of-report.revenue-database') },
      ]);
    }
  };

  const { response: revisionResponse } = useReactQuery<Revision>({
    url: REVISIONS.BY_ID.INDEX(id ?? ''),
    enabled: Boolean(id),
    gcTime: TIME.ONE_DAY,
    staleTime: TIME.ONE_DAY,
  });

  useEffect(() => {
    // todo move this logic to the sidebar so it router correctly
    const currentTab = tabs.find((tab) => tab.id === currentId);

    if (!selectedRevisionId) {
      setBreadCrumbPath([
        { '/': 'Home' },
        { [REPORTS]: 'Reports' },
        { '/home/reports/report': currentTab?.title || t('pages.reports.type-of-report.revenue-database') },
      ]);
    } else {
      const basePath = REVISION.BY_ID.REPORTS.replace(':report?', currentId);

      navigate(basePath.replace(':revisionId', selectedRevisionId));

      setBreadCrumbPath([
        { '/': 'Home' },
        { [`/revision/${id}`]: `Revision ${revisionResponse?.data?.revisionName ?? ''}` },
        { [`/revision/${id}/reports`]: 'Reports' },
        {
          [`/revision/${id}/reports/${currentTab?.id}`]:
            currentTab?.title || t('pages.reports.type-of-report.revenue-database'),
        },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // todo: make the tabs wider to make them look more like the figma design
  return (
    <div className={container()}>
      <Breadcrumbs manualPaths={breadCrumbPath} />

      <div className={headerContainer()}>
        <h1 className={title()}>{t('pages.reports.title')}</h1>
      </div>

      <Tabs onChange={onTabChange} defaultValue={currentId} tabs={tabs} report />
    </div>
  );
}

export default Reports;
