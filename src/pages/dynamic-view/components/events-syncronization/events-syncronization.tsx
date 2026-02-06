/* eslint-disable sonarjs/no-nested-functions */
import { useState } from 'react';

import { Trans, useTranslation } from 'react-i18next';
import { LuFileX2, LuFolderSync } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';

import { Modal, Tabs } from 'components';
import { NOTIFICATION_CLOSE_TIME, PAGINATION } from 'constants/default';
import { SYNC } from 'constants/endpoints';
import { UPLOADS_LOGS } from 'constants/routes';
import { useModal, useNotification, useReactMutate, useReactQuery } from 'hooks';

import ErrorSyncModal from './error-sync';
import EventSyncStyles from './events-syncronization-styles';
import FlagsComponent from './flags';
import NonLinerDistributionComponent from './non-linear-distribution';
import WorkOrderComponent from './work-order';

import type { Flags, FlagsGetParams, NonLinerDistribution, SyncGetParams } from './events-syncronization-types';
import type { ModalOnOkProps } from 'components';
import type { ApiResponse, UseState, WorkOrders, WorkOrdersGetParams } from 'types';

type EventsSynchronizationProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  revisionId: string;
};

const { longTab } = EventSyncStyles();

function EventsSynchronization(props: EventsSynchronizationProps) {
  const { open, setOpen, revisionId } = props;
  const [activeTab, setActiveTab] = useState<string | null>('workOrder');
  const [openErrorModal, setOpenErrorModal] = useState(false);
  const [errorType] = useState<'workOrder' | 'flags' | 'linear' | null>(null);
  const [isValid, setIsValid] = useState(false);
  const [valuesToSync, setValuesToSync] = useState<WorkOrders[] | Flags[] | NonLinerDistribution[]>([]);
  const [queryParams, setQueryParams] = useState<WorkOrdersGetParams>({
    ...PAGINATION.FIVE_PAGE_SIZE,
    startDate: null,
    endDate: null,
  });

  const { modal } = useModal();
  const navigate = useNavigate();

  const [flagsQueryParams, setFlagsQueryParams] = useState<FlagsGetParams>({
    ...PAGINATION.FIVE_PAGE_SIZE,
    startDate: null,
    endDate: null,
  });

  const [syncQueryParams, setSyncQueryParams] = useState<SyncGetParams>({
    ...PAGINATION.FIVE_PAGE_SIZE,
    startDate: null,
    endDate: null,
  });

  const onWorkOrderDataChange = (startDate: string | null, endDate: string | null) => {
    setQueryParams((prev) => ({
      ...prev,
      startDate,
      endDate,
      pageIndex: 0,
    }));
  };

  const onFlagsDataChange = (startDate: string | null, endDate: string | null, flagPrefix?: string) => {
    setFlagsQueryParams((prev) => ({
      ...prev,
      startDate,
      endDate,
      flagPrefix,
      pageIndex: 0,
    }));
  };

  const onSyncDataChange = (startDate: string | null, endDate: string | null) => {
    setSyncQueryParams((prev) => ({
      ...prev,
      startDate,
      endDate,
      pageIndex: 0,
    }));
  };

  const { mutate } = useReactMutate();
  const { notification } = useNotification();

  const { response: workOrderData, isFetching: loadingWorkOrder } = useReactQuery<ApiResponse<WorkOrders>>({
    url: SYNC.WORK_ORDERS,
    searchParams: {
      ...queryParams,
      page: queryParams.pageIndex,
      size: queryParams.pageSize,
      revisionId,
    },
    enabled: Boolean(activeTab === 'workOrder' && queryParams.startDate && queryParams.endDate),
  });

  const { response: flagsData, isFetching: loadingFlags } = useReactQuery<ApiResponse<Flags>>({
    url: SYNC.FLAGS,
    searchParams: {
      ...flagsQueryParams,
      page: flagsQueryParams.pageIndex,
      size: flagsQueryParams.pageSize,
      revisionId,
    },
    enabled: Boolean(activeTab === 'flags' && flagsQueryParams.startDate && flagsQueryParams.endDate),
  });

  const { response: syncData, isFetching: loadingSync } = useReactQuery<ApiResponse<NonLinerDistribution>>({
    url: SYNC.NON_LINEAR,
    searchParams: {
      ...syncQueryParams,
      page: syncQueryParams.pageIndex,
      size: syncQueryParams.pageSize,
      revisionId,
    },
    enabled: Boolean(activeTab === 'linear-distribution' && syncQueryParams.startDate && syncQueryParams.endDate),
  });

  const { t } = useTranslation();

  const handleSyncData = (data: object, syncType: string, onSuccessCallback: () => void) => {
    mutate(
      {
        url: SYNC.APPLY_MERGE,
        method: 'POST',
        json: {
          type: syncType,
          entities: data,
          flagTypeProvided: false,
        },
      },
      {
        onSettled: (_, error) => {
          if (error?.data) {
            onSuccessCallback();

            notification({
              variant: 'error',
              autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
              content: error?.data?.message,
            });
          } else {
            onSuccessCallback();
            setIsValid(false);
            setValuesToSync([]);

            setTimeout(() => {
              modal({
                logo: <LuFolderSync className="size-14 text-cardinal-700" />,
                title: t('pages.dynamic-view.sync.sync-start'),
                content: (
                  <span>
                    <Trans i18nKey="pages.dynamic-view.sync.sync-subtitle" />
                  </span>
                ),
                cancelButtonContent: t('pages.dynamic-view.sync.close'),
                okButtonContent: t('pages.dynamic-view.sync.view-logs'),
                onCancel: () => undefined,
                onOk: ({ onSuccessCallback }) => {
                  navigate(`${UPLOADS_LOGS}?tab=${t('pages.uploads-logs.sync')}`);
                  setOpen(false);
                  onSuccessCallback();
                },
              });
            }, 320);
          }
        },
      },
    );
  };

  const syncMutation = (props: ModalOnOkProps) => {
    const { onFailedCallback } = props;

    if (valuesToSync.length > 0) {
      let data: WorkOrders[] | Flags[] | NonLinerDistribution[] = [];
      let syncType: string;
      let title = '';

      if (activeTab === 'workOrder') {
        syncType = 'WORK_ORDER';
        title = 'Work Order';
      } else if (activeTab === 'flags') {
        syncType = 'FLAG';
        title = 'Flags';
      } else {
        title = 'Non-Linear Distribution';
        syncType = 'NON_LINEAR_DISTRIBUTION';
      }

      data = [...valuesToSync];

      onFailedCallback();

      modal({
        logo: <LuFileX2 className="size-14 text-cardinal-700" />,
        title: t('pages.dynamic-view.sync.title'),
        // eslint-disable-next-line style/jsx-one-expression-per-line
        content: <span>{t('pages.dynamic-view.sync.subtitle', { title })} </span>,

        okButtonContent: t('pages.dynamic-view.sync.continue'),
        onCancel: () => undefined,
        onOk: ({ onSuccessCallback }) => handleSyncData(data, syncType, onSuccessCallback),
      });
    }
  };

  const tabs = [
    {
      id: 'workOrder',
      title: t('pages.dynamic-view.events-synchronization.table.work-order'),
      content: (
        <WorkOrderComponent
          data={workOrderData?.data?.items}
          pagination={workOrderData?.data?.pagination}
          onPaginationChange={setQueryParams}
          setIsValid={setIsValid}
          loading={loadingWorkOrder}
          onWorkOrderDataChange={onWorkOrderDataChange}
          setValuesToSync={setValuesToSync}
        />
      ),
    },
    {
      id: 'flags',
      title: t('pages.dynamic-view.events-synchronization.flags'),
      content: (
        <FlagsComponent
          data={flagsData?.data?.items || []}
          pagination={flagsData?.data?.pagination}
          onPaginationChange={setFlagsQueryParams}
          setIsValid={setIsValid}
          loading={loadingFlags}
          onFlagsDataChange={onFlagsDataChange}
          setValuesToSync={setValuesToSync as React.Dispatch<React.SetStateAction<Flags[]>>}
        />
      ),
    },
    {
      id: 'linear-distribution',
      title: t('pages.dynamic-view.events-synchronization.linear-distribution'),
      content: (
        <NonLinerDistributionComponent
          data={syncData?.data?.items || []}
          pagination={syncData?.data?.pagination}
          onPaginationChange={setSyncQueryParams}
          setIsValid={setIsValid}
          loading={loadingSync}
          onSyncDataChange={onSyncDataChange}
          setValuesToSync={setValuesToSync}
        />
      ),
    },
  ];

  const onClosed = () => {
    setOpen(false);
  };

  return (
    <>
      <ErrorSyncModal open={openErrorModal} setOpen={setOpenErrorModal} data={[]} errorType={errorType} />

      <Modal
        shouldReRender
        className="min-w-[884px]"
        variant="window"
        title={t('pages.dynamic-view.events-synchronization.event-synchronization')}
        open={open}
        setOpen={setOpen}
        onCancel={onClosed}
        onClose={onClosed}
        disableOnOkButton={!isValid}
        onOk={syncMutation}
        allowOnClose
        okButtonContent={t('pages.dynamic-view.events-synchronization.sync')}>
        <Tabs
          tabs={tabs}
          defaultValue={activeTab || ''}
          onChange={(tabId) => {
            setActiveTab(tabId);
            setIsValid(false);
          }}
          modal
          tabButtonCustomClass={longTab()}
          contentCustomClassName="flex pt-9"
        />
      </Modal>
    </>
  );
}

export default EventsSynchronization;
