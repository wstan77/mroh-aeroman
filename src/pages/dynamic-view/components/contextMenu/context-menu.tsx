import { useTranslation } from 'react-i18next';
import { AiOutlineEdit } from 'react-icons/ai';
import { LuFileX2 } from 'react-icons/lu';
import { RiDeleteBin6Line, RiFileCopyLine } from 'react-icons/ri';

import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { useNotification } from 'hooks';

import { haveSameCustomerId } from '../dynamic-view-calendar/dynamic-view-calendar-utils';

import ContextMenuStyles from './context-menu-styles';

import type { CalendarView } from 'render/calendar/calendar-view';
import type { EventView } from 'render/event-view';
import type { Event, UseState } from 'types';

interface ContextMenuProps {
  contextMenu: { x: number; y: number };
  setContextMenu: (value: { x: number; y: number } | null) => void;
  selectedEvent: Event;
  setOpenEditCreateModal: (value: boolean) => void;
  handleDeleteEvent: (event: Event | string[], onSuccessCallback: () => void) => void;
  calendar: CalendarView;
  setIsCopyAvailable: (value: boolean) => void;
  selectedView: EventView;
  setIsOpenMultipleEdit: UseState<boolean>;
  setIsEditing: (value: boolean) => void;
  setEventId?: (id: string | null) => void;
  modal: any;
}

function ContextMenu({
  contextMenu,
  setContextMenu,
  selectedEvent,
  setEventId,
  setOpenEditCreateModal,
  handleDeleteEvent,
  selectedView,
  calendar,
  setIsOpenMultipleEdit,
  setIsCopyAvailable,
  setIsEditing,
  modal,
}: ContextMenuProps) {
  const { container, option, eventSummary } = ContextMenuStyles();

  const { t } = useTranslation();
  const { notification } = useNotification();

  const selectedEvents = calendar.selected.length;
  const selectedEventsExist = selectedEvents > 0;
  const shouldDisplayMultipleOptions = haveSameCustomerId(calendar);

  let mode: 'multiple' | 'selected' | 'none' = 'selected';

  const onDeleteClick = () => {
    const eventData = selectedEvents > 1 ? calendar.selected.map((value) => value.item.event.id) : selectedEvent;

    if (selectedEvents > 1000) {
      notification({
        variant: 'error',
        content: t('pages.dynamic-view.delete-event.delete-limit'),
        autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
      });

      return;
    }

    modal({
      logo: <LuFileX2 className="size-14 text-cardinal-700" />,
      title: t('pages.dynamic-view.delete-event.title'),
      content: <div className="pb-6 text-body-s-regular text-gray-600">{t('pages.dynamic-view.delete-event.message')}</div>,
      okButtonContent: t('texts.delete'),
      onCancel: () => undefined,
      onOk: ({ onSuccessCallback }: any) => handleDeleteEvent?.(eventData, onSuccessCallback),
    });
  };

  if (shouldDisplayMultipleOptions) {
    mode = 'multiple';
  } else if (selectedEventsExist && !shouldDisplayMultipleOptions) {
    mode = 'none';
  }

  return (
    <div className={container({ mode })} style={{ top: contextMenu.y, left: contextMenu.x }}>
      {selectedEvents > 0 && (
        <div className={eventSummary()}>{t('pages.dynamic-view.common.events-selected', { count: selectedEvents })}</div>
      )}

      {(shouldDisplayMultipleOptions || selectedEvents === 0) && (
        <>
          <button
            className={option()}
            type="button"
            onClick={() => {
              if (selectedEvents > 1) {
                return setIsOpenMultipleEdit(true);
              }

              if (setEventId) {
                setIsEditing(true);
                setEventId(selectedEvent.id);
                setOpenEditCreateModal(true);
              }

              setContextMenu(null);
            }}>
            <AiOutlineEdit />

            {t('pages.dynamic-view.common.edit')}
          </button>

          <button
            id="copy"
            className={option()}
            type="button"
            onClick={(evt) => {
              setIsCopyAvailable(true);

              if (selectedView.selected) {
                return;
              }

              if (selectedEvents === 0) {
                calendar.setSelection(selectedView);

                return;
              }

              if (evt.ctrlKey || evt.metaKey) {
                calendar.setSelection(selectedView);
              } else {
                calendar.returnDraggable();
                calendar.setSelection(selectedView);
              }

              setContextMenu(null);
            }}>
            <RiFileCopyLine />

            {t('pages.dynamic-view.common.copy')}
          </button>
        </>
      )}

      <button
        className={option()}
        type="button"
        onClick={() => {
          onDeleteClick();
        }}>
        <RiDeleteBin6Line />

        {t('pages.dynamic-view.common.delete')}
      </button>
    </div>
  );
}

export default ContextMenu;
