import { useEffect, useState } from 'react';

import { Box, Flex } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';

import { Tabs } from 'components';

import Reports from './reports';
import Sync from './sync';
import Upload from './upload';
import UploadsLogsStyles from './uploads-logs-styles';

const { container, longTab, title } = UploadsLogsStyles();

function UploadsLogs() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const query = new URLSearchParams(location.search);
  const tabFromUrl = query.get('tab');

  const [activeTab, setActiveTab] = useState<string | null>(tabFromUrl || t('pages.uploads-logs.uploads'));

  useEffect(() => {
    if (tabFromUrl && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
    }
  }, [activeTab, tabFromUrl]);

  const handleTabChange = (tabId: string | null) => {
    setActiveTab(tabId);

    if (tabId) {
      navigate(`?tab=${tabId}`, { replace: true });
    }
  };

  const tabs = [
    {
      id: t('pages.uploads-logs.reports'),
      title: t('pages.uploads-logs.reports'),
      content: <Reports />,
    },
    {
      id: t('pages.uploads-logs.uploads'),
      title: t('pages.uploads-logs.uploads'),
      content: <Upload />,
    },
    {
      id: t('pages.uploads-logs.sync'),
      title: t('pages.uploads-logs.sync'),
      content: <Sync />,
    },
  ];

  return (
    <Box className={container()}>
      <Flex align="center">
        <h1 className={title()}>{t('pages.uploads-logs.title')}</h1>
      </Flex>

      <Tabs
        tabs={tabs}
        classNames={{ root: 'justify-start' }}
        defaultValue={activeTab || ''}
        onChange={handleTabChange}
        report
        tabButtonCustomClass={longTab()}
        contentCustomClassName="flex pt-9"
      />
    </Box>
  );
}

export default UploadsLogs;
