import { useEffect, useState } from 'react';

import { t } from 'i18next';
import { parseYMDate } from 'render/util/util';

import { Modal, Tabs } from 'components';
import Collapse from 'components/collapse';
import { PAGINATION } from 'constants/default';
import { DYNAMIC_VIEW, EVENTS, PARAMETERS } from 'constants/endpoints';
import { useCopyToClipboard } from 'hooks/use-copy-text';
import useReactQuery from 'hooks/use-react-query/use-react-query';
import { revisionsStore } from 'store';

import EventInformationChangeLog from './event-information-change-log';
import {
  BhlRatesSection,
  DatesSection,
  EventInformationSection,
  EventSegmentationSection,
  FlagsSection,
} from './event-information-content';
import { copyEventToClipboard } from './event-information-copy';

import type { ChangeLogGetParams } from './event-information-types';
import type { SelectOption } from 'components/select/select-types';
import type { ApiPaginatedGetParams, ApiResponse, LineForParameters, UseState } from 'types';
import type { Event, EventSegment } from 'types/api/dynamic-view/dynamic-view';
import type { Holiday } from 'types/api/revisions/holiday/holiday';

type EventInformationModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  setOpenEditModal: (value: boolean) => void;
  setEventId: (id: string | null) => void;
  setIsEditing: (value: boolean) => void;
  eventId?: string;
  holidayOptions?: SelectOption<Holiday>[];
  onEditPress?: (id: string) => void;
};

interface EventInformation extends Event {
  eventSegmentations: EventSegment[];
}

function EventInformationModal({
  open,
  setOpen,
  eventId,
  holidayOptions,
  setOpenEditModal,
  setEventId,
  onEditPress,
  setIsEditing,
}: EventInformationModalProps) {
  const [event, setEvent] = useState<EventInformation | null>();
  const [title, setTitle] = useState('');
  const [queryParams, setQueryParams] = useState<ApiPaginatedGetParams>({ ...PAGINATION.FIVE_PAGE_SIZE });
  const holidaysNames = event?.dates?.holidays.map(
    (holiday) => holidayOptions?.find((option) => option.value === holiday)?.name,
  );
  const { selectedRevisionId } = revisionsStore.getState();

  const { refetch: refetchSocket } = useReactQuery<EventInformation>({
    url: DYNAMIC_VIEW.GET_SINGLE_EVENT(eventId || ''),
    timeout: 120000,
    onCancel: () => refetchSocket(),
    enabled: false,
    onSuccess: (response) => {
      const data = response.data;

      if (data?.eventSegmentations.length) {
        for (const segment of data.eventSegmentations) {
          segment.dateIn = parseYMDate(segment.dateIn.toString());
        }

        data.eventSegmentations.sort((a, b) => a.dateIn.getTime() - b.dateIn.getTime());
      }

      setEvent(data);
      setEventId(eventId || '');
    },
  });

  const laneData = useReactQuery<ApiResponse<LineForParameters>>({
    url: PARAMETERS.REVISIONS.BY_ID.LINE.LINES(selectedRevisionId || ''),
    retry: false,
    enabled: Boolean(selectedRevisionId),
    searchParams: {
      page: 0,
      size: 100,
      active: true,
    },
  });

  const lanes = laneData.data?.data?.items ?? [];

  useEffect(() => {
    refetchSocket();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  useEffect(() => {
    if (event) {
      const customerCode = event?.eventInformation?.customerCode ?? '-';
      const fleetType = event?.eventInformation?.fleetType ?? '-';
      const checkType = event?.eventInformation?.checkTypeName ?? '-';
      const aircraftNumber = event?.eventInformation?.tailNumber ?? '-';

      setTitle(`${customerCode} | ${fleetType} | ${checkType} | ${aircraftNumber}`);
    }
  }, [event]);

  const { response } = useReactQuery<ApiResponse<ChangeLogGetParams>>({
    url: EVENTS.CHANGE_LOG(eventId || ''),
    searchParams: {
      ...queryParams,
      page: queryParams.pageIndex,
      size: queryParams.pageSize,
    },
    enabled: open && Boolean(eventId),
  });

  const [activeTab, setActiveTab] = useState<string | null>(t('pages.dynamic-view.event-information-modal.event-information'));
  const { copyTextToClipboard } = useCopyToClipboard();

  const formattedCopyInfo = () => {
    const data = response?.data?.items ?? [];

    if (activeTab === t('pages.dynamic-view.event-information-modal.event-information') && event) {
      copyTextToClipboard(copyEventToClipboard({ event, holidays: holidaysNames }));

      return;
    }

    if (data.length === 0) {
      return;
    }

    // titles
    const h1 = 'Date';
    const h2 = 'Field Change';
    const h3 = 'Edited By';

    // Calculate maximum widths per column
    let col1 = h1.length;
    let col2 = h2.length;
    let col3 = h3.length;

    // Single pass to compute widths
    for (const item of data) {
      const dateStr = String(item?.date ?? '');
      const fieldChangeStr = `${item?.field ?? ''} updated to ${item?.recent_value ?? ''}`;
      const userStr = String(item?.username ?? '');

      if (dateStr.length > col1) {
        col1 = dateStr.length;
      }

      if (fieldChangeStr.length > col2) {
        col2 = fieldChangeStr.length;
      }

      if (userStr.length > col3) {
        col3 = userStr.length;
      }
    }

    const header = `${h1.padEnd(col1)} | ` + `${h2.padEnd(col2)} | ` + `${h3.padEnd(col3)}\n`;

    const separator = `${'-'.repeat(col1)} | ` + `${'-'.repeat(col2)} | ` + `${'-'.repeat(col3)}\n`;

    // Rows (info)
    const lines: string[] = [];

    for (const item of data) {
      const fieldChange = `${item?.field ?? ''} updated to ${item?.recent_value ?? ''}`;

      lines.push(
        `${String(item?.date ?? '').padEnd(col1)} | ${fieldChange.padEnd(col2)} | ${String(item?.username ?? '').padEnd(col3)}`,
      );
    }

    const rows = lines.join('\n');

    const table = header + separator + rows;

    copyTextToClipboard(table);
  };

  const CollapseDatesContent = (
    <DatesSection
      dateIn={event?.dates?.dateIn}
      dateOut={event?.dates?.dateOut}
      Tat={event?.dates?.tat}
      holidays={holidaysNames?.join(', ')}
    />
  );

  const CollapsedEventInformationContent = (
    <EventInformationSection
      customer={event?.eventInformation?.customerName ?? ''}
      checkType={event?.eventInformation?.checkTypeName ?? ''}
      additionalInformation={event?.eventInformation?.additionalInformation ?? ''}
      fleetType={event?.eventInformation?.fleetType ?? 'N/A'}
      tailNumber={event?.eventInformation?.tailNumber ?? ''}
      shipNumber={event?.eventInformation?.shipNumber ?? 'N/A'}
      line={event?.eventInformation?.lineName ?? ''}
      customerLine={event?.eventInformation?.customerLine ?? ''}
      workOrder={event?.eventInformation?.workOrder ?? ''}
    />
  );

  const CollapsedFlagsContent = (
    <FlagsSection
      commercial={event?.flags?.commercial}
      operational={[...(event?.flags?.operational ?? []), ...(event?.flags?.planning ?? [])]}
      financial={event?.flags?.financial}
    />
  );

  const CollapsedEventSegmentationContent: JSX.Element[] | undefined = event?.eventSegmentations?.map(
    (value, index): JSX.Element => (
      <EventSegmentationSection
        key={value.id}
        lane={lanes.find((lane) => lane.id === value.lineId)}
        tat={value.tat}
        dateIn={value.dateIn}
        comments={value.comments}
        index={index}
      />
    ),
  );

  const RatesContent = <BhlRatesSection rates={event?.blhsAndRates?.rates} blhs={event?.blhsAndRates.blhs} />;

  const tabs = [
    {
      id: t('pages.dynamic-view.event-information-modal.event-information'),
      title: t('pages.dynamic-view.event-information-modal.event-information'),
      content: (
        <>
          <div>
            <Collapse collapsedSection={CollapseDatesContent}>{t('pages.dynamic-view.event-information-modal.dates')}</Collapse>
          </div>

          <div>
            <Collapse collapsedSection={CollapsedEventInformationContent}>
              {t('pages.dynamic-view.event-information-modal.event-information')}
            </Collapse>
          </div>

          <div>
            <Collapse collapsedSection={CollapsedFlagsContent}>
              {t('pages.dynamic-view.event-information-modal.flags')}
            </Collapse>
          </div>

          <div>
            <Collapse collapsedSection={CollapsedEventSegmentationContent}>
              {t('pages.dynamic-view.event-information-modal.event-segmentation')}
            </Collapse>
          </div>

          <div>
            <Collapse collapsedSection={RatesContent}>
              {t('pages.dynamic-view.event-information-modal.blhs-and-rates')}
            </Collapse>
          </div>
        </>
      ),
    },
    {
      id: t('pages.dynamic-view.event-information-modal.change-log'),
      title: t('pages.dynamic-view.event-information-modal.change-log'),
      content: (
        <EventInformationChangeLog
          data={response?.data?.items || []}
          pagination={response?.data?.pagination}
          onPaginationChange={setQueryParams}
        />
      ),
    },
  ];

  const onClosed = () => {
    setOpen(false);
  };

  return (
    <Modal
      shouldReRender
      className="min-w-[631px]"
      variant="window"
      title={title}
      open={open}
      setOpen={setOpen}
      onCancel={formattedCopyInfo}
      onClose={onClosed}
      onOk={({ onSuccessCallback }) => {
        setIsEditing(true);
        onEditPress?.(event?.id ?? '');
        setOpenEditModal(true);
        onSuccessCallback();
      }}
      okButtonContent={t('pages.dynamic-view.event-information-modal.edit')}
      cancelButtonContent={t('pages.dynamic-view.event-information-modal.copy')}
      allowOnClose>
      <Tabs
        tabs={tabs}
        defaultValue={activeTab || t('pages.dynamic-view.event-information-modal.event-information')}
        onChange={setActiveTab}
        modal
      />
    </Modal>
  );
}

export default EventInformationModal;
