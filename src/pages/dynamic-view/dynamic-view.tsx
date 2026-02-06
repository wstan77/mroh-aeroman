/* eslint-disable react-hooks/exhaustive-deps */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import dayjs from 'dayjs';
import { t } from 'i18next';
import { Trans } from 'react-i18next';
import { LuSettings } from 'react-icons/lu';
import { useLocation, useParams } from 'react-router-dom';
import { flatEvents, parseYMDate } from 'render/util/util';

import { Breadcrumbs, Button } from 'components';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import ENDPOINTS, { DYNAMIC_VIEW, EVENTS, PARAMETERS, REVISIONS } from 'constants/endpoints';
import { useLockBackButton, useNotification, useReactMutate, useReactQuery } from 'hooks';
import { initialBlockRestrictionFormState } from 'pages/parameters/revision/block-restriction/block-restriction-data';
import BlockRestrictionModal from 'pages/parameters/revision/block-restriction/block-restriction-modal';
import RevisionSummary from 'pages/revision/components/revision-summary';
import { revisionsStore } from 'store';
import { hasAtLeastOneEvent } from 'utils';

import { FORMATS } from '../../constants';

import { ClosureModal } from './components/closure-modal/closure-modal';
import CreateEvent from './components/create-event';
import DynamicViewCalendar from './components/dynamic-view-calendar';
import { getCopyEventData } from './components/dynamic-view-calendar/dynamic-view-calendar-utils';
import EventsSynchronization from './components/events-syncronization/events-syncronization';
import ExploreSection from './components/explore-section';
import QuickActions from './components/quick-actions';
import SummaryModal from './components/summary-modal/summary-modal';
import Tools from './components/tools/tool';
import VisualizationAndLayoutSection from './components/visualization-and-layout-section';
import DynamicViewStyles from './dynamic-view-styles';
import { transformEventPayload } from './dynamic-view-utils';

import type { EventDetails, EventFormValues } from './components/create-event/create-event-schema';
import type { SelectOption } from 'components/select/select-types';
import type { BlockRestrictionFormState } from 'pages/parameters/revision/block-restriction/block-restriction-types';
import type {
  ApiResponse,
  DynamicViewFiltersState,
  DynamicView as DynamicViewType,
  EditFormData,
  EditFormSegment,
  Event,
  EventSegment,
  Flag,
  Hangars,
  Holiday,
  OperationalFlagResponse,
  RevisionGet,
  StartSessionResponse,
  UpdateTuple,
} from 'types';
import type { FlatHangar } from 'types/render';

type ValidMonths = 12 | 24 | 36;

const { container, title, headerContainer, filtersContainer } = DynamicViewStyles();

function DynamicView() {
  const { id: revisionId } = useParams();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const viewParam = queryParams.get('view');
  const parsedMonth = Number(viewParam);
  const queryParamMonth: ValidMonths = parsedMonth === 12 || parsedMonth === 24 || parsedMonth === 36 ? parsedMonth : 36;
  const { mutateAsync } = useReactMutate();
  const { mutateAsync: mutateSession } = useReactMutate<StartSessionResponse>();

  const [currentMonths, setCurrentMonths] = useState<ValidMonths>(queryParamMonth || 36);
  const [currentDate, setCurrentDate] = useState<Date>(new Date(new Date().getFullYear(), 0, 1));
  const [searchText, setSearchText] = useState<string>('');
  const [eventDetails, setEventDetails] = useState<EventDetails>({});
  const [open, setOpen] = useState(false);
  const [openBlockRestrictionModal, setOpenBlockRestrictionModal] = useState(false);
  const { selectedRevisionId, selectedRevision } = revisionsStore.getState();
  const [openEventsSynchronization, setOpenEventsSynchronization] = useState(false);
  const [hangars, setHangars] = useState<FlatHangar[]>([]);
  const [filteredHangars, setFilteredHangars] = useState<Hangars[]>([]);
  const [filters, setFilters] = useState<DynamicViewFiltersState>({
    customer: [],
    category: [],
    fleetType: [],
    checkType: [],
  });

  const [eTag, setETag] = useState<string | null>(null);
  const [canStartSocket, setCanStartSocket] = useState(false);
  const socketTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const socketStartedRef = useRef(false);
  const [fullScreenActive, setFullScreenActive] = useState(false);
  const [eventId, setEventId] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<EventFormValues | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [undoAvailable, setUndoAvailable] = useState(false);
  const [redoAvailable, setRedoAvailable] = useState(false);
  const [editLocalValues, setEditLocalValues] = useState<Record<string, string | undefined>>({});
  const [operationalFlags, setOperationalFlags] = useState<SelectOption<Flag>[]>([]);
  const [apiHolidays, setApiHolidays] = useState<string[]>([]);
  const [holidayOptions, setHolidayOptions] = useState<Array<SelectOption<Holiday>>>([]);
  const [undoIsLoading, setUndoIsLoading] = useState(false);
  const [redoIsLoading, setRedoIsLoading] = useState(false);
  const [blockRestrictionData, setBlockRestrictionData] = useState<BlockRestrictionFormState>(initialBlockRestrictionFormState);
  const [loadingCopyPaste, setLoadingCopyPaste] = useState(false);
  const [isOpenMultipleEdit, setIsOpenMultipleEdit] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [blhsMonthlySummaryModal, setBlhsMonthlySummaryModal] = useState(false);

  const isAnyModalOpened = open || openBlockRestrictionModal || isOpenMultipleEdit;

  const undoKindsRef = useRef<string[]>([]);
  const redoKindsRef = useRef<string[]>([]);

  useLockBackButton(isAnyModalOpened);

  const { notification } = useNotification();
  const calculateEndDate = (start: Date, months: number) => {
    const endDate = dayjs(start)
      .add(months - 1, 'month')
      .endOf('month')
      .toDate();

    return dayjs(endDate).format(FORMATS.DATE.YEAR_MONTH_DAY_DASH);
  };

  const clearSocketTimer = () => {
    if (socketTimerRef.current) {
      clearTimeout(socketTimerRef.current);
      socketTimerRef.current = null;
    }
  };

  const scheduleNextSocket = (fn: () => void, delayMs = 3000) => {
    clearSocketTimer();

    socketTimerRef.current = setTimeout(() => {
      fn();
    }, delayMs);
  };

  const manualPaths = [
    { '/': 'Home' },
    { [`/revision/${revisionId}`]: `Revision ${selectedRevision}` },
    { [`/revision/${revisionId}/dynamic-view`]: 'HMS Dynamic' },
  ];

  const captureAndDownloadCanvas = () => {
    const scope: ParentNode = document;

    const canvases = scope.querySelectorAll<HTMLCanvasElement>('canvas');

    if (canvases.length < 2) {
      // we need the 2 canvas to create the png
      return;
    }

    const header = canvases[0];
    const body = canvases[1];

    const outWidth = Math.max(header.width, body.width);
    const outHeight = header.height + body.height;

    const out = document.createElement('canvas');

    out.width = outWidth;
    out.height = outHeight;

    const ctx = out.getContext('2d');

    if (!ctx) {
      return;
    }

    // Draw header above and body below
    ctx.drawImage(header, 0, 0);
    ctx.drawImage(body, 0, header.height);

    const link = document.createElement('a');

    link.href = out.toDataURL('image/png');
    link.download = 'dynamic-view-calendar.png';
    link.click();
  };

  const activeFilters = useMemo(() => {
    return Object.entries(filters).reduce(
      (acc, [key, value]) => {
        if (value.length > 0) {
          acc[key as keyof typeof filters] = value;
        }

        return acc;
      },
      {} as Partial<typeof filters>,
    );
  }, [filters]);

  const filtersEnabled = Boolean(searchText) || Object.keys(activeFilters).length > 0;
  const wasManuallyRefetched = useRef(false);

  // get the sessionID for redo/undo actions
  useEffect(() => {
    const startSession = async () => {
      try {
        const response = await mutateSession({
          url: DYNAMIC_VIEW.START_SESSION,
          method: 'POST',
        });

        if ('data' in response && response.data && 'sessionId' in response.data) {
          setSessionId((response.data as StartSessionResponse).sessionId);
        } else {
          setSessionId(null);
        }
      } catch (error) {
        console.warn('Failed to start session:', error);
        setSessionId(null);
      }
    };

    startSession();
  }, [mutateSession]);

  useEffect(() => {
    const noFiltersActive = searchText.trim() === '' && Object.keys(activeFilters).length === 0;

    if (noFiltersActive) {
      setFilteredHangars([]);
    }
  }, [searchText, activeFilters]);

  const { isFetching: loadingHolidays } = useReactQuery<Holiday[]>({
    url: REVISIONS.BY_ID.HOLIDAY_SEARCH(revisionId ?? ''),
    searchParams: {
      pageSize: 1000,
      page: 0,
      revisionId,
      customerId: editLocalValues?.customerId || '',
      dateIn: dayjs(editFormData?.dateIn).format(FORMATS.DATE.YEAR_MONTH_DAY_DASH) || '',
      dateOut: dayjs(editFormData?.dateOut).format(FORMATS.DATE.YEAR_MONTH_DAY_DASH) || '',
    },
    onSuccess: (response) => {
      if (response.data) {
        const activeHolidays = response.data.filter((item) => item.active); // display just the active holidays
        const holidayOptions = activeHolidays.map((item) => ({
          name: item.holidayName,
          value: item.holidayId as string,
          data: item,
        }));
        // preselect the holidays that are in the editFormData
        const holidays = holidayOptions.filter((h: { value: string }) => (apiHolidays ?? []).includes(h.value as string));

        if (holidays.length > 0) {
          setEditFormData((prev) => {
            if (!prev) {
              return null;
            }

            return {
              ...prev,
              holidays,
            };
          });
        }

        setHolidayOptions(holidayOptions);
      }
    },
    onError: () => {
      setHolidayOptions([]);
    },
    enabled: Boolean(revisionId) && Boolean(editFormData),
  });

  const { isFetching, refetch } = useReactQuery<DynamicViewType>({
    url: DYNAMIC_VIEW.GET_EVENTS(revisionId || ''),
    searchParams: {
      startDate: dayjs(currentDate).format(FORMATS.DATE.YEAR_MONTH_DAY_DASH),
      endDate: calculateEndDate(currentDate, currentMonths),
    },
    headers: {
      'X-Session-ID': sessionId || '',
    },

    onSuccess: (response) => {
      const etag = response.headers.get('etag');

      if (response.data?.hangars) {
        setHangars(flatEvents(response.data.hangars));
        setETag(etag);
        setUndoAvailable(response.data.undoAvailable);
        setRedoAvailable(response.data.redoAvailable);
      }

      setCanStartSocket(true);
    },
    onError: () => {
      setHangars([]);
    },
  });

  const { isFetching: isFetchingFilters, refetch: refetchFilters } = useReactQuery<DynamicViewType>({
    url: DYNAMIC_VIEW.GET_EVENTS(revisionId || ''),
    searchParams: {
      searchText,
      startDate: dayjs(currentDate).format(FORMATS.DATE.YEAR_MONTH_DAY_DASH),
      endDate: calculateEndDate(currentDate, currentMonths),
      ...activeFilters,
    },
    timeout: 120000,
    queryKey: ['dynamic-view-filters', revisionId, JSON.stringify(activeFilters), searchText, currentMonths, currentDate],
    useDefaultQueryParamStandard: true,
    onSuccess: (response) => {
      if (response.data?.hangars) {
        if (!hasAtLeastOneEvent(response.data.hangars) && !wasManuallyRefetched.current) {
          setFilteredHangars([]);

          notification({
            variant: 'info',
            content: 'No events found. Try adjusting your search or filters.',
            autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
          });
        }

        setFilteredHangars(response.data.hangars);
      }

      wasManuallyRefetched.current = false;
    },
    onError: () => {
      setFilteredHangars([]);
    },
    enabled: filtersEnabled,
  });

  // this handles the case where we need to update the time every 3 seconds
  const { refetch: refetchSocket } = useReactQuery<DynamicViewType>({
    url: DYNAMIC_VIEW.GET_EVENTS(revisionId || ''),
    searchParams: {
      startDate: dayjs(currentDate).format(FORMATS.DATE.YEAR_MONTH_DAY_DASH),
      endDate: calculateEndDate(currentDate, currentMonths),
    },
    timeout: 120000,
    onCancel: () => refetchSocket(),
    queryKey: ['websocket-sim', revisionId, currentMonths, eTag, currentDate],
    headers: {
      'If-None-Match': eTag || '',
      'X-Session-ID': sessionId || '',
    },
    // IMPORTANT: we do NOT want this to run automatically
    enabled: false,

    onSuccess: (response) => {
      const BeResponse = response.status;
      const newEtag = response.headers.get('etag');

      if (response.data && BeResponse !== 304) {
        if (filtersEnabled) {
          wasManuallyRefetched.current = true;
          refetchFilters(); // Refresh filters if they are active
        }

        setHangars(flatEvents(response.data.hangars));
        setETag(newEtag);
        setUndoAvailable(response.data.undoAvailable);
        setRedoAvailable(response.data.redoAvailable);
      }

      // Schedule the next socket 3s AFTER this one finished
      scheduleNextSocket(() => {
        if (socketStartedRef.current && canStartSocket) {
          refetchSocket();
        }
      });
    },

    onError: (error) => {
      // If it's 304, we just reprogram
      if (error?.response?.status === 304) {
        scheduleNextSocket(() => {
          if (socketStartedRef.current && canStartSocket) {
            refetchSocket();
          }
        });

        return;
      }

      // other error just cleans everything and stop
      setHangars([]);

      scheduleNextSocket(() => {
        if (socketStartedRef.current && canStartSocket) {
          refetchSocket();
        }
      });
    },
  });

  const { response: flagsResp } = useReactQuery<ApiResponse<Flag>>({
    url: REVISIONS.BY_ID.FLAGS.DATA(revisionId ?? ''),

    enabled: Boolean(revisionId),
  });

  const { response: operationalFlagsResp } = useReactQuery<OperationalFlagResponse>({
    url: DYNAMIC_VIEW.EVENT_FLAGS(eventId || ''),

    enabled: isEditing && Boolean(eventId),
  });

  const operationalFlagsitems = operationalFlagsResp?.data ?? { planning: [] };

  const defaultSelectedOperationalFlags: SelectOption<any>[] = operationalFlagsitems?.planning?.map((item) => ({
    name: item.flagName,
    value: item.id,
    data: item,
  }));

  const defaultSelectedFlags: SelectOption<Flag>[] = useMemo(() => {
    const items = flagsResp?.data?.items ?? [];
    const activeFlags = items?.filter((item) => item.flagStatus === 'ACTIVE');

    return activeFlags.map((item) => ({
      name: item.flagName,
      value: item.id,
      data: item,
    }));
  }, [flagsResp]);

  const parseLocalDate = (dateStr?: string | null) => {
    if (!dateStr) {
      return null;
    }

    const [y, m, d] = dateStr.split('-').map(Number);

    return new Date(y, m - 1, d);
  };

  useEffect(() => {
    return () => {
      socketStartedRef.current = false;
      clearSocketTimer();
    };
  }, []);

  useEffect(() => {
    // The sequential cycle starts ONLY once when we can "socket"
    if (canStartSocket && !socketStartedRef.current) {
      socketStartedRef.current = true;
      // schedule the first socket 3s after the initial successful request

      scheduleNextSocket(() => {
        refetchSocket();
      });
    }

    // Cleanup on unmount or if socket is disabled
    return () => {
      if (!canStartSocket) {
        socketStartedRef.current = false;
        clearSocketTimer();
      }
    };
  }, [canStartSocket]);

  // GET the event information for the edit mode
  const { isFetching: loadingEvent } = useReactQuery<EditFormData>({
    url: DYNAMIC_VIEW.GET_SINGLE_EVENT(eventId || ''),

    onSuccess: (response) => {
      const holidayIds = (response.data?.dates?.holidays ?? []) as string[];

      setApiHolidays(holidayIds);

      if (response.data) {
        const editIds = {
          aircraftId: response.data.eventInformation?.aircraftId,
          categoryId: response.data.eventInformation?.categoryId,
          checkTypeId: response.data.eventInformation?.checkTypeId,
          customerId: response.data.eventInformation?.customerId,
          fleetTypeId: response.data.eventInformation?.fleetTypeId,
          lineId: response.data.eventInformation?.lineId,
          tailNumber: response.data.eventInformation?.tailNumberId,
          oldPatternId: response.data.eventInformation?.patternId,
          patternType: response.data.eventInformation?.patternType,
        };

        const currentOperationalFlags = (response.data.flags.planning ?? []).map((value) => ({
          name: value.flagName ?? '',
          value: value.id ?? '',
          data: {
            id: value.id ?? '',
            revisionId: value.revisionId ?? '',
            flagStatus: value.flagStatus ?? '',
            icon: value.icon ?? '',
            flagOrder: value.flagOrder,
            flagName: value.flagName ?? '',
            description: value.description ?? '',
            flagCode: value.flagCode ?? '',
            createdAt: value.createdAt ?? '',
            updatedAt: value.updatedAt ?? '',
          } as unknown as Flag,
        }));

        setOperationalFlags(currentOperationalFlags);

        const lanes = hangars.flatMap((hangar) => hangar.lines);
        const segments = (response.data.eventSegmentations as unknown as EventSegment[]) ?? [];

        const formattedResponse = {
          dateIn: parseLocalDate(`${response.data.dates?.dateIn}`) ?? null,
          dateOut: parseLocalDate(`${response.data.dates?.dateOut}`) ?? null,
          tat: response.data.dates?.tat ?? undefined,
          holidays: [],
          flags: (response.data.flags.commercial ?? []).map((value) => ({
            name: value.name,
            value: value.flagId,
            data: {
              flagOrder: value.flagOrder,
              flagName: value.name,
              description: value.description,
            },
          })),

          pinEvent: response.data.eventInformation?.isPinned ?? true,
          hideEvent: response.data.eventInformation?.isHideEventHMS ?? false,

          customerCode: response.data.eventInformation?.customerName ?? '',
          category: response.data.eventInformation?.categoryName ?? '',
          pattern: response.data.eventInformation.patternId ?? 'none',
          checkType: response.data.eventInformation?.checkTypeName ?? '',
          tailNumber: response.data.eventInformation?.tailNumber ?? '',
          line: response.data.eventInformation?.lineName ?? '',
          additionalInformation: response.data.eventInformation?.additionalInformation ?? '',
          workOrder: response.data.eventInformation?.workOrder ?? '',
          customerLine: response.data.eventInformation?.customerLine ?? '',
          segmentationList: segments
            .map<EditFormSegment>((seg: EventSegment) => ({
              id: seg.id,
              line: lanes.find((lane) => lane.id === seg.lineId)?.name ?? '',
              tat: seg.tat ?? null,
              dateIn: parseYMDate(seg.dateIn.toString()),
              comments: seg.comments ?? '',
              lineId: seg.lineId ?? '',
            }))
            .sort((a, b) => (a.dateIn?.getTime() || 0) - (b.dateIn?.getTime() || 0)),

          billingEfficiency:
            response.data.eventInformation?.billingEfficiency != null
              ? response.data.eventInformation.billingEfficiency
              : '100.00',
          airframe: response.data.blhsAndRates.blhs.airframe ?? null,
          backshop: response.data.blhsAndRates.blhs.backshop ?? null,
          components: response.data.blhsAndRates.blhs.components ?? null,
          engineering: response.data.blhsAndRates.blhs.engineering ?? null,
          interior: response.data.blhsAndRates.blhs.interior ?? null,
          ndt: response.data.blhsAndRates.blhs.ndt ?? null,
          paint: response.data.blhsAndRates.blhs.paint ?? null,
          totalBlhs: response.data.blhsAndRates.blhs.totalBlhs ?? null,
          airframeMaterialRate: response.data.blhsAndRates.rates.airframeMaterialRate ?? null,
          airframeRate: response.data.blhsAndRates.rates.airframeRate ?? null,
          backshopMaterialRate: response.data.blhsAndRates.rates.backshopMaterialRate ?? null,
          backshopRate: response.data.blhsAndRates.rates.backshopRate ?? null,
          componentMaterialRate: response.data.blhsAndRates.rates.componentMaterialRate ?? null,
          componentsRate: response.data.blhsAndRates.rates.componentsRate ?? null,
          engineeringRate: response.data.blhsAndRates.rates.engineeringRate ?? null,
          interiorRate: response.data.blhsAndRates.rates.interiorRate ?? null,
          miscellaneousRate: response.data.blhsAndRates.rates.miscellaneousRate ?? null,
          ndtRate: response.data.blhsAndRates.rates.ndtRate ?? null,
          paintRate: response.data.blhsAndRates.rates.paintRate ?? null,
        };

        setEditFormData(formattedResponse);
        setEditLocalValues(editIds);
      }
    },
    onError: () => {
      setEditFormData(null);
      setEventId(null);
      setOpen(false);
      setIsEditing(false);

      notification({
        variant: 'error',
        content: (
          <Trans
            i18nKey="texts.notifications.something-went-wrong"
            values={{
              type: t('pages.dynamic-view.create-event.event'),
            }}
          />
        ),

        autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
      });
    },
    enabled: isEditing && Boolean(eventId),
  });

  const revisionRequest = useReactQuery<RevisionGet>({
    url: REVISIONS.BY_ID.INDEX(selectedRevisionId || ''),
    searchParams: { page: 1 },
    queryKey: ['revision', selectedRevisionId],
  });

  const revision = revisionRequest.data?.data;
  const dateString = revision?.closure || '';
  const closureDate = dateString ? parseLocalDate(dateString.split('T')[0]) : null;

  const handleDeleteEvent = async (event: Event | string[], onSuccessCallback: () => void) => {
    await mutateAsync(
      {
        url: Array.isArray(event) ? DYNAMIC_VIEW.BULK_DELETE() : EVENTS.DELETE(event.id),
        method: 'DELETE',
        json: {
          eventIds: Array.isArray(event) ? event : undefined,
        },
        headers: {
          'X-Session-ID': sessionId || '',
        },
      },
      {
        onSettled: (_, error) => {
          if (error?.data) {
            notification({
              variant: 'error',
              content: error?.data?.details?.[0] || error?.data.message,
              autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
            });

            onSuccessCallback();
          } else {
            if (Array.isArray(event)) {
              notification({
                variant: 'success',
                content: (
                  <Trans
                    i18nKey="texts.notifications.bulk-delete"
                    values={{
                      total: event.length,
                    }}
                  />
                ),

                autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
              });
            } else {
              notification({
                variant: 'success',
                content: (
                  <Trans
                    i18nKey="texts.notifications.register-deleted"
                    values={{
                      type: t('pages.dynamic-view.create-event.event'),
                      name: `${event.customerCode || event.customer} ${event.fleetType} ${event.checkType} ${event.tailNumber}`,
                    }}
                  />
                ),

                autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
              });
            }

            undoKindsRef.current.push(t('pages.dynamic-view.create-event.event'));
            redoKindsRef.current = [];
            refetch();
            onSuccessCallback();
          }
        },
      },
    );
  };

  const handleDeleteBlockRestriction = async (id: string, lineName: string, onSuccessCallback: () => void) => {
    try {
      await mutateAsync({
        url: PARAMETERS.BLOCK_RESTRICTION.DELETE,
        method: 'PUT',
        json: { blockRestrictionIds: [id] },
        headers: {
          'X-Session-ID': sessionId || '',
        },
      });

      notification({
        variant: 'success',
        content: (
          <Trans
            i18nKey="texts.notifications.register-deleted"
            values={{
              type: t('pages.parameters.block-restriction-parameters.title'),
              name: lineName,
            }}
          />
        ),

        autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
      });

      undoKindsRef.current.push(t('pages.parameters.block-restriction-parameters.title'));
      redoKindsRef.current = [];

      refetch();
      onSuccessCallback();
    } catch {
      notification({
        variant: 'error',
        content: (
          <Trans
            i18nKey="texts.notifications.failed-to-delete"
            values={{
              type: t('pages.parameters.block-restriction-parameters.title'),
              name: lineName,
            }}
          />
        ),
        autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
      });

      onSuccessCallback();
    }
  };

  const redoEvent = async () => {
    setRedoIsLoading(true);

    try {
      await mutateAsync({
        url: DYNAMIC_VIEW.REDO_EVENT,
        method: 'POST',
        headers: {
          'X-Session-ID': sessionId || '',
        },
      });

      const kind = redoKindsRef.current.pop();

      if (kind) {
        notification({
          variant: 'success',
          content: (
            <Trans
              i18nKey="utils.common.successful-operation"
              values={{
                type: kind,
              }}
            />
          ),
          autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
        });

        undoKindsRef.current.push(kind);
      }

      refetch();
      setRedoIsLoading(false);
    } catch {
      setRedoIsLoading(false);

      notification({
        variant: 'error',
        content: <Trans i18nKey="texts.notifications.error-occurred" />,
        autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
      });
    }
  };

  const undoEvent = async () => {
    setUndoIsLoading(true);

    try {
      await mutateAsync({
        url: DYNAMIC_VIEW.UNDO_EVENT,
        method: 'POST',
        headers: {
          'X-Session-ID': sessionId || '',
        },
      });

      setUndoIsLoading(false);

      const kind = undoKindsRef.current.pop();

      if (kind) {
        notification({
          variant: 'success',
          content: (
            <Trans
              i18nKey="utils.common.successful-operation"
              values={{
                type: kind,
              }}
            />
          ),
          autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
        });

        redoKindsRef.current.push(kind);
      }

      refetch();
    } catch {
      setUndoIsLoading(false);

      notification({
        variant: 'error',
        content: <Trans i18nKey="texts.notifications.error-occurred" />,
        autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
      });
    }
  };

  const handleEditPress = (id: string) => {
    setOpen(true);
    setEventId(id);
  };

  const onCopySelected = useCallback(
    async (updates: UpdateTuple[], creating: boolean): Promise<void> => {
      const ids = updates.map(([event]) => event.id);

      if (!closureDate) {
        return;
      }

      setLoadingCopyPaste(true);

      const formatDate = dayjs(closureDate).format(FORMATS.DATE.DAY_MONTH_YEAR_DIGIT_DASH);

      if (updates[0][0].initialDate < closureDate) {
        notification({
          content: t('texts.notifications.block-edit', { date: formatDate }),
          variant: 'error',
          autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
        });

        refetch();
        setLoadingCopyPaste(false);

        return;
      }

      const { successes, failures } = await getCopyEventData({
        eventIds: ids,
        mutateAsync,
        url: 'bff/events/',
        sessionId,
      });

      const headers = {
        ...(sessionId ? { 'X-Session-ID': sessionId } : {}),
      };

      const newInfo: EditFormData[] = [];

      if (successes.length === 0) {
        notification({
          variant: 'error',
          content: (
            <Trans
              i18nKey={ids.length === 1 ? 'pages.dynamic-view.common.single-failed' : 'pages.dynamic-view.common.bulk-failed'}
              values={{
                count: ids.length,
              }}
            />
          ),
          autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
        });

        return setLoadingCopyPaste(false);
      }

      // only fetch those with lines
      successes.forEach((e) => {
        const match = updates.find(([el]) => el.id === e.id) || [];

        const [event, lane] = match;

        if (event && lane) {
          e.dates.dateIn = event.initialDate;
          e.dates.dateOut = event.endDate;
          e.eventInformation.lineId = lane.id;
          newInfo.push(e);
        }
      });

      const creationResults = await Promise.allSettled(
        newInfo.map((payload) =>
          mutateAsync({
            url: creating ? ENDPOINTS.EVENTS.CREATE(revisionId || '') : ENDPOINTS.EVENTS.UPDATED(revisionId || '', payload.id),
            method: creating ? 'POST' : 'PUT',
            headers,
            timeout: 120000,
            json: {
              ...transformEventPayload(payload),
            },
          }),
        ),
      );

      let createdCount = 0;
      let failedCount = failures?.length || 0;
      let singleSuccessIndex: number | null = null;
      let singleFailedIndex: number | null = null;

      creationResults.forEach((res, index) => {
        if (res.status === 'fulfilled') {
          createdCount += 1;
          singleSuccessIndex = index;
        } else {
          failedCount += 1;
          singleFailedIndex = index;
        }
      });

      // update undo/redo each creation count for one undo/redo
      if (createdCount > 0) {
        for (let i = 0; i < createdCount; i++) {
          undoKindsRef.current.push(t('pages.dynamic-view.create-event.event'));
        }

        redoKindsRef.current = [];
      }

      type SuccessKey =
        | 'pages.dynamic-view.common.single-create'
        | 'pages.dynamic-view.common.single-updated'
        | 'pages.dynamic-view.common.bulk-create'
        | 'pages.dynamic-view.common.bulk-create-updated';

      type FailedKey =
        | 'pages.dynamic-view.common.single-failed'
        | 'pages.dynamic-view.common.single-updated-failed'
        | 'pages.dynamic-view.common.bulk-failed'
        | 'pages.dynamic-view.common.bulk-failed-updated';

      if (createdCount > 0 && createdCount === 1 && singleSuccessIndex !== null) {
        const singleEvent = newInfo[singleSuccessIndex];
        // eslint-disable-next-line style/operator-linebreak
        const eventName =
          `${singleEvent.eventInformation.customerName ?? ''}  ${singleEvent.eventInformation.checkTypeName ?? ''} ${singleEvent.eventInformation.tailNumber ?? ''}`.trim();

        const successMessageSingle: SuccessKey = creating
          ? 'pages.dynamic-view.common.single-create'
          : 'pages.dynamic-view.common.single-updated';

        notification({
          variant: 'success',
          content: (
            <Trans
              i18nKey={successMessageSingle}
              values={{
                count: eventName,
              }}
            />
          ),
          autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
        });
      }

      if (createdCount > 0 && createdCount > 1) {
        const successMessageBulk: SuccessKey = creating
          ? 'pages.dynamic-view.common.bulk-create'
          : 'pages.dynamic-view.common.bulk-create-updated';

        notification({
          variant: 'success',
          content: (
            <Trans
              i18nKey={successMessageBulk}
              values={{
                count: createdCount,
              }}
            />
          ),
          autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
        });
      }

      if (failedCount > 0 && failedCount > 1) {
        const messageFailedBulk: FailedKey = creating
          ? 'pages.dynamic-view.common.bulk-failed'
          : 'pages.dynamic-view.common.bulk-failed-updated';

        notification({
          variant: 'error',
          content: (
            <Trans
              i18nKey={messageFailedBulk}
              values={{
                count: failedCount,
              }}
            />
          ),
          autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
        });
      }

      if (failedCount > 0 && failedCount === 1 && singleFailedIndex !== null) {
        const singleEvent = newInfo[singleFailedIndex];
        // eslint-disable-next-line style/operator-linebreak
        const eventName =
          `${singleEvent.eventInformation.customerName ?? ''}  ${singleEvent.eventInformation.checkTypeName ?? ''} ${singleEvent.eventInformation.tailNumber ?? ''}`.trim();

        const messageFailedSingle: FailedKey = creating
          ? 'pages.dynamic-view.common.single-failed'
          : 'pages.dynamic-view.common.single-updated-failed';

        notification({
          variant: 'error',
          content: (
            <Trans
              i18nKey={messageFailedSingle}
              values={{
                count: eventName,
              }}
            />
          ),
          autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
        });
      }

      setLoadingCopyPaste(false);
    },

    [getCopyEventData, mutateAsync, revisionId, sessionId, refetch, notification],
  );

  useEffect(() => {
    if (!open) {
      setEventId(null);
      setEditFormData(null);
      setEditLocalValues({});
      setIsEditing(false);
    }
  }, [open]);

  const [closureModalOpen, setClosureModalOpen] = useState(false);

  const onClosureDateChange = (date: Date | null) => {
    if (!revision || !date) {
      return;
    }

    mutateAsync({
      url: REVISIONS.BY_ID.INDEX(selectedRevisionId || ''),
      method: 'PATCH',
      json: {
        ...revision,
        closure: date.toISOString(),
      },
      headers: {
        'X-Session-ID': sessionId || '',
      },
    })
      .then(() => {
        notification({
          variant: 'success',
          content: (
            <div>
              <Trans
                className="block"
                i18nKey="texts.notifications.updated-successfully"
                values={{ type: t('pages.home.modals.revision-modal.new-revision'), name: revision.revisionName }}
              />

              <br />

              <Trans
                className="block"
                i18nKey="texts.notifications.closure"
                values={{ date: dayjs(date).format(FORMATS.DATE.YEAR_MONTH_DAY_DASH) }}
              />
            </div>
          ),
          autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
        });

        return revisionRequest.refetch();
      })
      .catch(() => {
        notification({
          variant: 'error',
          content: t('texts.notifications.revision-failed'),
          autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
        });
      });
  };

  const handleBlhsMonthlySummary = () => {
    setBlhsMonthlySummaryModal(true);
  };

  return (
    <div className={container()}>
      <ClosureModal
        open={closureModalOpen}
        onClose={() => setClosureModalOpen(false)}
        onSave={onClosureDateChange}
        initialDate={closureDate}
      />

      {!fullScreenActive && (
        <>
          <Breadcrumbs manualPaths={manualPaths} />

          <RevisionSummary />
        </>
      )}

      <div className={headerContainer()}>
        <h1 className={title()}>{t('pages.dynamic-view.title-hms')}</h1>

        <Button variant="icon-secondary" no-outlined onClick={() => setClosureModalOpen(true)}>
          <LuSettings size={20} className="black" aria-label="Edit revision settings" />
        </Button>
      </div>

      <div className={filtersContainer()}>
        <QuickActions
          setFullScreenActive={setFullScreenActive}
          fullScreenActive={fullScreenActive}
          undoAvailable={undoAvailable}
          redoAvailable={redoAvailable}
          redoEvent={redoEvent}
          undoEvent={undoEvent}
          undoIsLoading={undoIsLoading}
          redoIsLoading={redoIsLoading}
        />

        <ExploreSection
          searchText={searchText}
          setSearchText={setSearchText}
          setFilters={setFilters}
          filters={filters}
          hangarOptions={filteredHangars}
          setFilteredHangars={setFilteredHangars}
          filteredHangars={filteredHangars}
        />

        <VisualizationAndLayoutSection
          defaultMonths={currentMonths}
          setCurrentMonths={setCurrentMonths}
          setCurrentDate={setCurrentDate}
          currentDate={currentDate}
        />

        <Tools
          captureAndDownloadCanvas={captureAndDownloadCanvas}
          openSyncModal={setOpenEventsSynchronization}
          blhsMonthlySummary={handleBlhsMonthlySummary}
        />
      </div>

      <DynamicViewCalendar
        closure={closureDate}
        monthsToShow={currentMonths}
        currentDate={currentDate}
        setEventDetails={setEventDetails}
        defaultData={hangars}
        dynamicViewLoading={isFetching || isFetchingFilters || loadingCopyPaste}
        filteredHangars={filteredHangars}
        searchTextIsActive={filtersEnabled}
        setEventId={setEventId}
        setOpenEditCreateModal={setOpen}
        setOpen={setOpen}
        setOpenBlockRestrictionModal={setOpenBlockRestrictionModal}
        handleDeleteEvent={handleDeleteEvent}
        setBlockRestrictionData={setBlockRestrictionData}
        handleDeleteBlockRestriction={handleDeleteBlockRestriction}
        holidayOptions={holidayOptions}
        onEditPress={handleEditPress}
        onCopySelected={onCopySelected}
        isOpenMultipleEdit={isOpenMultipleEdit}
        setIsOpenMultipleEdit={setIsOpenMultipleEdit}
        sessionId={sessionId}
        setIsEditing={setIsEditing}
      />

      {open && (
        <CreateEvent
          open={open}
          setOpen={setOpen}
          title={!eventId ? t('pages.dynamic-view.add-new-event-title') : t('pages.dynamic-view.edit-event-title')}
          subTitle={!eventId ? t('pages.dynamic-view.add-new-event-subtitle') : ''}
          details={eventDetails}
          isNew={!eventId}
          revisionId={revisionId || ''}
          refetch={refetch}
          defaultFlags={defaultSelectedFlags}
          defaultSelectedOperationalFlags={defaultSelectedOperationalFlags}
          operationalFlags={operationalFlags}
          editFormData={editFormData}
          setEditFormData={setEditFormData}
          setEventId={setEventId}
          loadingEvent={loadingHolidays || loadingEvent}
          eventId={eventId}
          sessionId={sessionId}
          editLocalValues={editLocalValues}
          holidayOptions={holidayOptions}
          undoKindsRef={undoKindsRef}
          redoKindsRef={redoKindsRef}
          setIsEditing={setIsEditing}
          closureDate={closureDate}
        />
      )}

      {openBlockRestrictionModal && (
        <BlockRestrictionModal
          open={openBlockRestrictionModal}
          setOpen={setOpenBlockRestrictionModal}
          invalidate={refetch}
          formState={blockRestrictionData}
          revisionId={selectedRevisionId || ''}
          sessionId={sessionId || ''}
          undoKindsRef={undoKindsRef}
          redoKindsRef={redoKindsRef}
        />
      )}

      {blhsMonthlySummaryModal && (
        <SummaryModal
          open={blhsMonthlySummaryModal}
          setOpen={setBlhsMonthlySummaryModal}
          revisionId={revisionId}
          timeframe={currentMonths}
          startDate={dayjs(currentDate).format(FORMATS.DATE.YEAR_MONTH_DAY_DASH)}
        />
      )}

      <EventsSynchronization
        open={openEventsSynchronization}
        setOpen={setOpenEventsSynchronization}
        revisionId={selectedRevisionId || ''}
      />
    </div>
  );
}

export default DynamicView;
