import { useState } from 'react';

import { useTranslation } from 'react-i18next';

import { Modal, Tabs } from 'components';
import { REVISIONS } from 'constants/endpoints';
import useReactQuery from 'hooks/use-react-query/use-react-query';

import { SummaryModalStyles } from './summary-modal-styles';
import SummaryTable from './summary-modal-table';

import type { BLHsSummaryGet, SummaryModalProps } from './summary-modal-types';
import type { RevisionGet } from 'types';

const { container, modal, footer, tabPanel } = SummaryModalStyles();

function SummaryModal(props: SummaryModalProps) {
  const { open, setOpen, revisionId, timeframe, startDate } = props;
  const [revision, setRevision] = useState<RevisionGet | undefined>();
  const [data, setData] = useState<BLHsSummaryGet>();
  const queryParams = [revision?.revisionId, timeframe, startDate];

  const { t } = useTranslation();

  const { isFetching: loadingRevision } = useReactQuery<RevisionGet>({
    url: REVISIONS.BY_ID.INDEX(revisionId || ''),
    searchParams: {
      page: 1,
    },
    onSuccess: (response) => {
      if (response.data) {
        const revisionData = response.data;

        setRevision(revisionData);
      }
    },
    enabled: true,
  });

  const { isFetching: loadingBlhs } = useReactQuery<BLHsSummaryGet | undefined>({
    url: REVISIONS.BLHS,
    searchParams: {
      revisionId: queryParams[0],
      timeframe: queryParams[1],
      startMonth: queryParams[2],
    },
    onSuccess: (response) => {
      if (response.data) {
        const summary = response.data;

        setData(summary);
      }
    },
    enabled: queryParams.every((v) => v != null),
  });

  const loading = loadingBlhs || loadingRevision;

  const tabs = [
    {
      id: 'with-overflow',
      title: t('pages.dynamic-view.components.summary-modal.tabs.blh-with-overflow.title'),
      content: <SummaryTable items={data?.withoutOverflow?.months ?? []} />,
    },
    {
      id: 'without-overflow',
      title: t('pages.dynamic-view.components.summary-modal.tabs.blh-without-overflow.title'),
      content: <SummaryTable items={data?.withOverflow?.months ?? []} />,
    },
  ];

  return (
    <Modal
      open={open}
      disableFooterButtons
      title={t('pages.dynamic-view.components.summary-modal.title')}
      subTitle={t('pages.dynamic-view.components.summary-modal.sub-title')}
      className={modal()}
      onClose={() => setOpen(false)}>
      <div className={container()}>
        {!loading && data && (
          <Tabs
            modal
            tabs={tabs}
            defaultValue="with-overflow"
            classNames={{
              panel: tabPanel(),
            }}
          />
        )}

        <p className={footer()}>{t('pages.dynamic-view.components.summary-modal.footer')}</p>
      </div>
    </Modal>
  );
}

export default SummaryModal;
