import { useState } from 'react';

import { t } from 'i18next';
import { useParams } from 'react-router-dom';

import { Breadcrumbs, Tabs } from 'components';
import { TIME } from 'constants/default';
import { REVISIONS } from 'constants/endpoints';
import { useReactQuery, useRevisionsStore } from 'hooks';
import RevisionSummary from 'pages/revision/components/revision-summary';

import BlhsAndRevenueAdjustments from './general/blhs-and-revenue-adjustments';
import RevisionEvents from './general/revision-events';
import {
  subNavigationEventmanagement,
  subNavigationRevenuemanagement,
  tabsRevenueOptionsHeaders,
} from './revenue-options-data';
import RevenueOptionsStyles from './revenue-options-styles';
import * as Tables from './tables';

import type {
  EventsOptionManagementSubNavigation,
  RevenueOptionManagement,
  RevenueOptionManagementSubNavigation,
} from './revenue-options-types';
import type { Revision } from 'types';

const { container, title, tabsContainer } = RevenueOptionsStyles();

function RevenueTables(selected: RevenueOptionManagementSubNavigation, revision?: Revision) {
  const tables = {
    rates: <Tables.Rates revision={revision} />,
    'blhs-revenue-adjustments': <BlhsAndRevenueAdjustments />,
    labor: <Tables.Labor revision={revision} />,
    engineering: <Tables.Engineering revision={revision} />,
    materials: <Tables.Materials revision={revision} />,
    miscellaneous: <Tables.Miscellaneous revision={revision} />,
  };

  return tables[selected as RevenueOptionManagementSubNavigation];
}

function EventsTables(selected: EventsOptionManagementSubNavigation, revision?: Revision) {
  const tables = {
    'revision-events': <RevisionEvents revision={revision} />,
  };

  return tables[selected as EventsOptionManagementSubNavigation];
}

function RevenueOptions() {
  const { currentRevenueOptionTab, currentSubmenuTab } = useRevisionsStore();
  const [selectedManagement, setSelectedManagement] = useState<RevenueOptionManagement | null>(
    (currentRevenueOptionTab as RevenueOptionManagement) ?? 'blhs-revenue-management',
  );
  const [selectedRevenueNav, setSelectedRevenueNav] = useState<RevenueOptionManagementSubNavigation | null>(
    (currentSubmenuTab as RevenueOptionManagementSubNavigation) || 'rates',
  );
  const [selectedEventsNav, setSelectedEventsNav] = useState<EventsOptionManagementSubNavigation | null>('revision-events');

  const { revisionId } = useParams();

  const { response: revisionResponse } = useReactQuery<Revision>({
    url: REVISIONS.BY_ID.INDEX(revisionId ?? ''),
    enabled: Boolean(revisionId),
    gcTime: TIME.ONE_DAY,
    staleTime: TIME.ONE_DAY,
  });

  const manualPaths = [
    { '/': 'Home' },
    { [`/revision/${revisionId}`]: `Revision ${revisionResponse?.data?.revisionName ?? ''}` },
    { [`/revision/${revisionId}/revenue-options`]: 'Revenue Options' },
  ];

  const onSelectedManagementChange = (management: string | null) => {
    if (management) {
      setSelectedManagement(management as RevenueOptionManagement);

      if (management === 'events-management') {
        setSelectedEventsNav('revision-events');
      } else {
        setSelectedRevenueNav('rates');
      }
    }
  };

  const onSelectedSubNavigationRevenueManagementChange = (subNavigation: string | null) => {
    if (subNavigation) {
      setSelectedRevenueNav(subNavigation as RevenueOptionManagementSubNavigation);
    }
  };

  const onSelectedSubNavigationEventsManagementChange = (subNavigation: string | null) => {
    if (subNavigation) {
      setSelectedEventsNav(subNavigation as EventsOptionManagementSubNavigation);
    }
  };

  const shouldRenderRevisionSummary = [
    'rates',
    'blhs-revenue-adjustments',
    'engineering',
    'miscellaneous',
    'materials',
    'labor',
    'events-management',
  ].includes(selectedRevenueNav ?? '');

  return (
    <div className={container()}>
      <Breadcrumbs manualPaths={manualPaths} defaultFormmat />

      {shouldRenderRevisionSummary && <RevisionSummary />}

      <div className={tabsContainer()}>
        <h1 className={title()}>{t('pages.revenue-options.title')}</h1>

        <Tabs
          defaultValue={currentRevenueOptionTab || 'blhs-revenue-management'}
          tabs={tabsRevenueOptionsHeaders}
          onChange={onSelectedManagementChange}
        />

        {selectedManagement === 'blhs-revenue-management' ? (
          <Tabs
            variant="pills"
            defaultValue={selectedRevenueNav || 'rates'}
            tabs={subNavigationRevenuemanagement}
            onChange={onSelectedSubNavigationRevenueManagementChange}
          />
        ) : (
          <Tabs
            variant="pills"
            defaultValue={selectedEventsNav || 'revision-events'}
            tabs={subNavigationEventmanagement}
            onChange={onSelectedSubNavigationEventsManagementChange}
          />
        )}

        {selectedManagement === 'blhs-revenue-management'
          ? RevenueTables(selectedRevenueNav ?? 'rates', revisionResponse?.data)
          : EventsTables(selectedEventsNav ?? 'revision-events', revisionResponse?.data)}
      </div>
    </div>
  );
}

export default RevenueOptions;
