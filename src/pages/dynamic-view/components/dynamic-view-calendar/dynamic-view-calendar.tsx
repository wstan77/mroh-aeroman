import type { MouseEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

import dayjs from 'dayjs';
import cloneDeep from 'lodash.clonedeep';
import { Trans, useTranslation } from 'react-i18next';
import { EventView } from 'render/event-view';
import { HangarView } from 'render/hangar/hangar-view';
import { LaneView } from 'render/lane/lane-view';
import { layout } from 'render/layout';
import { sortLanes } from 'render/patch';
import { Renderer } from 'render/renderer';
import { SegmentView } from 'render/segment/segment-view';
import { makeTimeSpan } from 'render/util/util';

import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { useLockBackButton, useModal, useNotification } from 'hooks';

import { FORMATS } from '../../../../constants';
import BlockRestrictionContextMenu from '../BlockRestrictionContextMenu/block-restriction-context-menu';
import ContextMenu from '../contextMenu';
import EventInformationModal from '../event-information-modal/event-information-modal';
import FloatingButton from '../floating-button';
import MultipleEventEdit from '../multiple-event-edit';
import Tooltip from '../tooltip/tooltip';

import { drawHeaderMonths } from './dynamic-view-calendar-draw-helpers';
import { generateMonths, getEventIdsFromHangar } from './dynamic-view-calendar-utils';
import { validateDrop } from './validaiton';

import type { EventDetails } from '../create-event/create-event-schema';
import type { SelectOption } from 'components/select/select-types';
import type { BlockRestrictionFormState } from 'pages/parameters/revision/block-restriction/block-restriction-types';
import type { Event, Hangars, UpdateTuple, UseState } from 'types';
import type { Holiday } from 'types/api/revisions/holiday/holiday';
import type { FlatHangar } from 'types/render';

const HEADER_HEIGHT = 24;

interface DynamicViewCalendarProps {
  monthsToShow?: number;
  closure: Date | null;
  currentDate: Date;
  setEventDetails: (details: EventDetails) => void;
  defaultData: FlatHangar[];
  dynamicViewLoading?: boolean;
  filteredHangars: Hangars[];
  searchTextIsActive: boolean;
  setOpenEditCreateModal: (value: boolean) => void;
  setOpen: (value: boolean) => void;
  setOpenBlockRestrictionModal: (value: boolean) => void;
  handleDeleteEvent: (event: Event | string[], onSuccessCallback: () => void) => void;
  setBlockRestrictionData: (value: BlockRestrictionFormState) => void;
  setEventId?: (id: string | null) => void;
  handleDeleteBlockRestriction: (id: string, lineName: string, onSuccessCallback: () => void) => void;
  onCopySelected: (tuple: UpdateTuple[], creating: boolean) => Promise<void>;
  isOpenMultipleEdit: boolean;
  setIsOpenMultipleEdit: UseState<boolean>;
  sessionId?: string | null;
  holidayOptions?: SelectOption<Holiday>[];
  setIsEditing: (value: boolean) => void;
  onEditPress?: (id: string) => void;
}

function DynamicViewCalendar({
  monthsToShow = 12,
  closure,
  currentDate,
  setEventDetails,
  defaultData,
  dynamicViewLoading,
  filteredHangars,
  searchTextIsActive,
  setOpenEditCreateModal,
  setEventId,
  setOpen,
  setOpenBlockRestrictionModal,
  handleDeleteEvent,
  setBlockRestrictionData,
  handleDeleteBlockRestriction,
  holidayOptions,
  onCopySelected,
  isOpenMultipleEdit,
  setIsOpenMultipleEdit,
  sessionId,
  setIsEditing,
  onEditPress,
}: DynamicViewCalendarProps) {
  const renderer = useRef(new Renderer()).current;
  const parentRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { t } = useTranslation();
  const { modal } = useModal();
  const { modal: deleteModalOpen, isOpen: isDeleteModalOpen } = useModal();
  const { notification } = useNotification();
  const [months, setMonths] = useState(() => generateMonths(monthsToShow, currentDate));

  useLockBackButton(isDeleteModalOpen);

  const [openInformationModal, setOpenInformationModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [selectedView, setSelectedView] = useState<EventView | null>(null);

  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);

  // states y ref for the tooltip
  const [tooltip, setTooltip] = useState<{ event: Event | null; x: number; y: number; content?: string } | null>(null);

  // ref for header canvas for the sticky effect
  const headerCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // handle canvas size for floating button position
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  renderer.calendar.closure = closure;

  renderer.model.onEventClick = (evt) => {
    setSelectedEvent(evt.event);
    setSelectedView(evt);
    setOpenInformationModal(true);
  };

  const openModalAndConfirm = (): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      modal({
        title: t('components.overlap-modal.title'),
        content: t('components.overlap-modal.subtitle'),
        okButtonContent: t('components.overlap-modal.confirm'),
        cancelButtonContent: t('components.overlap-modal.cancel'),
        onOk: ({ onSuccessCallback }) => {
          onSuccessCallback();
          resolve(true);
        },
        onCancel: () => {
          resolve(false);
        },
      });
    });
  };

  renderer.model.onEventResize = (trigger) => {
    return new Promise((resolve, reject) => {
      const evt = trigger.item;
      const lane = trigger.source.lane;
      const eventCopy = cloneDeep(evt.event);

      eventCopy.initialDate = evt.initialDate;
      eventCopy.endDate = evt.endDate;

      openModalAndConfirm()
        .then((accepted) => {
          if (!accepted) {
            reject(new Error('cancelled'));

            return;
          }

          resolve();

          return onCopySelected([[eventCopy, lane.lane]], false);
        })
        .catch(console.error);
    });
  };

  renderer.model.onEventDrop = (triggers, calendar) =>
    new Promise((resolve, reject) => {
      if (triggers.length < 1) {
        resolve();

        return;
      }

      const dropData: UpdateTuple[] = [];
      let overlapped = false;
      const canMove = true;

      for (const trigger of triggers) {
        const validation = validateDrop(trigger, calendar);

        if (!trigger.target || !validation) {
          notification({
            variant: 'warning',
            content: <Trans i18nKey="pages.dynamic-view.common.overflow-warning-drop" />,
            autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
          });

          if (!validation) {
            // forces the return of the event to the original lane
            trigger.target = null;
          }

          reject(new Error('validation'));

          return;
        }

        if (!overlapped) {
          overlapped = trigger.target.overlapsEvent(trigger.item);
        }

        const eventClone = cloneDeep(trigger.item.event);

        eventClone.initialDate = trigger.item.initialDate;
        eventClone.endDate = trigger.item.endDate;

        if (!closure) {
          return;
        }

        const formatDate = dayjs(closure).format(FORMATS.DATE.DAY_MONTH_YEAR_DIGIT_DASH);

        if (eventClone.initialDate < closure) {
          notification({
            content: t('texts.notifications.block-edit', { date: formatDate }),
            variant: 'error',
            autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
          });

          trigger.target = null; // We don't want to move this event; we want it back in its original location.
          reject(new Error('closure-block')); // This will help us reject the onEventDrop promise and prevent everything else from running.

          return; // Exit the loop and the function immediately.
        }

        dropData.push([eventClone, trigger.target.lane]);
      }

      if (!overlapped) {
        resolve();
        onCopySelected(dropData, false);

        return;
      }

      if (canMove) {
        openModalAndConfirm()
          .then((confirmed) => {
            if (confirmed) {
              resolve();

              return onCopySelected(dropData, false);
            }

            return reject(new Error('cancelled'));
          })
          .catch(console.error);
      }
    });

  renderer.model.onEventMenu = (evt) => {
    const menuX = evt.bounds.start / 2 + evt.bounds.end / 2;
    const menuY = evt.bounds.top / 2 + evt.bounds.bottom / 2;

    setTooltip(null);
    setSelectedView(evt);

    setSelectedEvent(evt.event);
    setContextMenu({ x: menuX, y: menuY });
  };

  renderer.model.onLaneClick = (lane, dateIn) => {
    setSelectedEvent(null);
    setSelectedView(null);
    setOpen(true);

    setEventDetails({ laneId: lane.id, dateIn });
  };

  renderer.model.onLaneDrop((action) => {
    setSelectedEvent(null);
    setSelectedView(null);
    setOpen(true);

    const { target, range } = action;
    const [dateIn, dateOut] = range;

    setEventDetails({ laneId: target.id, dateIn, dateOut });
  });

  renderer.model.onDrag(() => {
    setTooltip(null);
  });

  renderer.model.onHoverStart = (v, action) => {
    const userPointX = action.x - 25;
    const userPointY = action.y - 35;

    if (v instanceof LaneView && action.x < v.x) {
      setTooltip({
        event: null,
        x: userPointX,
        y: userPointY,
        content: v.code,
      });
    }

    if (v instanceof HangarView) {
      setTooltip({
        event: null,
        x: userPointX,
        y: userPointY,
        content: v.code,
      });
    }

    if (v instanceof EventView || v instanceof SegmentView) {
      const hoveredEvent = v as SegmentView | EventView;

      const userPointX = action.x;
      const userPointY = action.y;

      const { width: calW, height: calH } = renderer.calendar;
      const { start, top } = hoveredEvent.bounds;

      if (userPointX + 200 > calW) {
        setTooltip({
          event: hoveredEvent.event,
          x: start - 100,
          y: userPointY + 30,
        });
      } else if (userPointY + 200 > calH) {
        setTooltip({
          event: hoveredEvent.event,
          x: userPointX + 10,
          y: top - 100,
        });
      } else {
        setTooltip({
          event: hoveredEvent.event,
          x: userPointX + 10,
          y: userPointY + 20,
        });
      }
    }
  };

  renderer.model.onHoverEnd = () => {
    setTooltip(null);
  };

  renderer.onResize((size) => {
    setCanvasSize(size);
  });

  // to display a context menu for block restriction
  const [restrictionMenu, setRestrictionMenu] = useState<{
    x: number;
    y: number;
    data: {
      blockRestrictionId: string;
      initialDate: Date;
      endDate: Date;
      lineId: string;
      description: string;
      lineName: string;
    };
  } | null>(null);

  // ref to be able to display context menu on cell
  const [pasteMenu, setPasteMenu] = useState<{
    x: number;
    y: number;
    targetMonthIndex: number;
    targetLineId: string;
    anchorRatio: number;
    targetDay: number;
    targetMonth: number;
    targetYear: number;
    anchorDate: Date;
  } | null>(null);

  // copy state for the paste cell function
  const [isCopyAvailable, setIsCopyAvailable] = useState(false);

  renderer.model.onLaneMenu = (_, point) => {
    if (isCopyAvailable && renderer.calendar.selected.length > 0) {
      setTooltip(null);

      setPasteMenu({
        x: point.x,
        y: point.y,
        targetMonthIndex: 1,
        targetLineId: 'id',
        anchorRatio: 10,
        targetDay: 10,
        targetMonth: 10,
        targetYear: 10,
        anchorDate: new Date(),
      });
    }
  };

  renderer.model.onRestrictionMenu((action) => {
    setTooltip(null);

    setRestrictionMenu({
      x: action.point.x,
      y: action.point.y,
      data: {
        blockRestrictionId: action.target.blockRestrictionInfo.blockRestrictionId,
        initialDate: action.target.blockRestrictionInfo.initialDate,
        endDate: action.target.blockRestrictionInfo.endDate,
        lineId: action.target.blockRestrictionInfo.lineId,
        description: action.target.blockRestrictionInfo.description,
        lineName: action.calendar.lanes.find((l) => l.lane.id === action.target.blockRestrictionInfo.lineId)?.lane.name ?? '',
      },
    });
  });

  renderer.model.onClosureHit((action) => {
    const formatDate = dayjs(action.date).format(FORMATS.DATE.DAY_MONTH_YEAR_DIGIT_DASH);

    notification({
      content: t('texts.notifications.block-edit', { date: formatDate }),
      variant: 'error',
      autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
    });
  });

  const resetBlockRestrictionMenu = () => {
    setBlockRestrictionData({
      isNew: true,
      selectedBlockRestriction: undefined,
      values: {
        lineId: '',
        initialDate: null,
        endDate: null,
        description: '',
      },
    });
  };

  // Close a context menu if clicked outside
  useEffect(() => {
    function handleGlobalClick(ev: MouseEvent) {
      const container = containerRef.current;

      if (!container) {
        return;
      }

      setContextMenu(null);
      setRestrictionMenu(null);
      setPasteMenu(null);

      const outsideCanvas = !container.contains(ev.target as Node);

      if (outsideCanvas && !isOpenMultipleEdit) {
        renderer.calendar.returnDraggable();
      }
    }

    document.addEventListener('click', handleGlobalClick as unknown as EventListener);

    return () => document.removeEventListener('click', handleGlobalClick as unknown as EventListener);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpenMultipleEdit]);

  useEffect(() => {
    const newMonths = generateMonths(monthsToShow, currentDate);

    setMonths(newMonths);
  }, [currentDate, monthsToShow]);

  useEffect(() => {
    const headerCanvas = headerCanvasRef.current;

    if (!headerCanvas || months.length === 0) {
      return;
    }

    const headerCtx = headerCanvas.getContext('2d');

    if (!headerCtx) {
      return;
    }

    const dpr = window.devicePixelRatio || 1;

    // The total width of the header canvas must match the width of the calendar.
    const baseX = layout.headerWidth;
    const calendarWidth = renderer.calendar.width;
    const availableWidth = Math.max(0, calendarWidth - baseX);

    // DPI scaling
    headerCanvas.width = calendarWidth * dpr;
    headerCanvas.height = HEADER_HEIGHT * dpr;
    headerCanvas.style.width = `${calendarWidth}px`;
    headerCanvas.style.height = `${HEADER_HEIGHT}px`;
    headerCtx.setTransform(1, 0, 0, 1, 0, 0);
    headerCtx.scale(dpr, dpr);

    // dayWidth and widths per month based on availableWidth
    const totalDays = renderer.calendar.daySpan;
    const dayWidth = totalDays > 0 ? availableWidth / totalDays : 0;

    const monthWidths = renderer.calendar.span.map((m) => m.days * dayWidth);

    // Draw with variable widths (to support zoom)
    drawHeaderMonths(headerCtx, calendarWidth, months, monthWidths, HEADER_HEIGHT);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [months, renderer.calendar.width, renderer.calendar.span]);

  useEffect(() => {
    const patch = sortLanes(defaultData);

    renderer.calendar.mergeHangar(patch);

    resetBlockRestrictionMenu();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultData, renderer]);

  useEffect(() => {
    renderer.calendar.span = makeTimeSpan(currentDate, monthsToShow);
  }, [monthsToShow, currentDate, renderer]);

  useEffect(() => {
    const hangarEventIds = new Set(filteredHangars.flatMap(getEventIdsFromHangar));

    renderer.calendar.lanes.forEach((lane) => {
      lane.events.forEach((event) => {
        const lit = !searchTextIsActive || hangarEventIds.has(event.id);

        event.dimmed = !lit;
      });
    });

    renderer.queueRender('filters changed');
  }, [filteredHangars, searchTextIsActive, renderer]);

  useEffect(() => {
    const tab = window as any;

    if (parentRef.current) {
      renderer.attach(parentRef.current);
      tab.dv = renderer;

      return () => {
        delete tab.dv;
      };
    }
  }, [parentRef, renderer]);

  const setBlockRestrictionEdit = () => {
    if (restrictionMenu) {
      setBlockRestrictionData({
        isNew: false,
        selectedBlockRestriction: {
          blockRestrictionId: restrictionMenu.data.blockRestrictionId,
          lineId: restrictionMenu.data.lineId,
          lineName: restrictionMenu.data.lineName,
          initialDate: dayjs(restrictionMenu.data.initialDate).toDate(),
          endDate: dayjs(restrictionMenu.data.endDate).toDate(),
          description: restrictionMenu.data.description,
          lineCode: '',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        values: {
          lineId: restrictionMenu.data.lineName,
          initialDate: dayjs(restrictionMenu.data.initialDate).toDate(),
          endDate: dayjs(restrictionMenu.data.endDate).toDate(),
          description: restrictionMenu.data.description,
        },
      });

      setOpenBlockRestrictionModal(true);
    }
  };

  const handleEditPress = (id: string) => {
    onEditPress?.(id);
    setSelectedEvent(null);
  };

  return (
    <div ref={containerRef} className={`relative size-full ${dynamicViewLoading ? 'pointer-events-none blur-sm' : ''}`}>
      {canvasSize.width > 0 && canvasSize.height > 1 && !dynamicViewLoading ? (
        <div
          className="pointer-events-none absolute z-10"
          style={{
            top: 0,
            left: canvasSize.width - 50,
            height: canvasSize.height,
          }}>
          <div
            className="pointer-events-auto sticky"
            style={{
              top: 'calc(100vh - 80px)',
            }}>
            <FloatingButton
              onClickAddNewEvent={() => setOpen(true)}
              setOpenBlockRestrictionModal={setOpenBlockRestrictionModal}
            />
          </div>
        </div>
      ) : (
        <div className="fixed bottom-6 right-6 z-10">
          {!dynamicViewLoading && (
            <FloatingButton
              onClickAddNewEvent={() => setOpen(true)}
              setOpenBlockRestrictionModal={setOpenBlockRestrictionModal}
            />
          )}
        </div>
      )}

      <canvas ref={headerCanvasRef} className="bloc pointer-events-none sticky left-0 top-[34px] z-10" />

      <div ref={parentRef} style={{ width: '100%' }} />

      {restrictionMenu && (
        <BlockRestrictionContextMenu
          position={{ x: restrictionMenu.x, y: restrictionMenu.y }}
          zone={restrictionMenu.data}
          setRestrictionMenu={setRestrictionMenu}
          editBlockRestriction={setBlockRestrictionEdit}
          handleDeleteBlockRestriction={handleDeleteBlockRestriction}
        />
      )}

      {contextMenu && selectedEvent && selectedView && (
        <ContextMenu
          contextMenu={contextMenu}
          setContextMenu={setContextMenu}
          selectedEvent={selectedEvent}
          calendar={renderer.calendar}
          selectedView={selectedView}
          setOpenEditCreateModal={setOpenEditCreateModal}
          setEventId={setEventId}
          handleDeleteEvent={handleDeleteEvent}
          setIsCopyAvailable={setIsCopyAvailable}
          setIsOpenMultipleEdit={setIsOpenMultipleEdit}
          setIsEditing={setIsEditing}
          modal={deleteModalOpen}
        />
      )}

      {selectedEvent && openInformationModal && (
        <EventInformationModal
          open={openInformationModal}
          setOpen={setOpenInformationModal}
          eventId={selectedEvent?.id}
          holidayOptions={holidayOptions}
          setOpenEditModal={setOpen}
          setEventId={setEventId ?? (() => {})}
          onEditPress={handleEditPress}
          setIsEditing={setIsEditing}
        />
      )}

      {pasteMenu && renderer.calendar.selected.length > 0 && isCopyAvailable && (
        <div
          className="absolute z-20 rounded-md border bg-white shadow-md"
          style={{ left: pasteMenu.x, top: pasteMenu.y, width: 114 }}>
          <button
            type="button"
            className="text-body-xs w-full px-3 py-2 text-left hover:bg-gray-100"
            onClick={async () => {
              const p = { x: pasteMenu.x, y: pasteMenu.y };
              const cal = renderer.calendar.pivotPasteTargets(p);

              setPasteMenu(null);

              const updates: UpdateTuple[] = [];
              let invalidCount = 0;

              for (const e of cal.elements) {
                if (!e.newLane) {
                  invalidCount++;

                  continue;
                }

                updates.push([e.event, e.newLane.lane]);
              }

              if (invalidCount) {
                return notification({
                  variant: 'info',
                  content: <Trans i18nKey="pages.dynamic-view.common.overflow-warning" />,
                  autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
                });
              }

              await onCopySelected(updates, true);

              setPasteMenu(null);
              setIsCopyAvailable(false);
              setSelectedEvent(null);
            }}>
            {t('pages.dynamic-view.common.total-paste', { count: renderer.calendar.selected.length })}
          </button>
        </div>
      )}

      {tooltip && (
        <Tooltip
          key={tooltip.event?.id ?? `hl-${tooltip.content}`}
          setTooltip={setTooltip}
          tooltip={tooltip}
          content={tooltip.content}
        />
      )}

      {isOpenMultipleEdit && (
        <MultipleEventEdit
          eventIds={renderer.calendar.selected.map((event) => event.item.event.id)}
          open={isOpenMultipleEdit}
          setOpen={setIsOpenMultipleEdit}
          sessionId={sessionId}
          calendar={renderer.calendar}
        />
      )}
    </div>
  );
}

export default DynamicViewCalendar;
