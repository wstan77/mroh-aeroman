import type { CalendarView } from 'render/calendar/calendar-view';
import type { DragTriggerEvent } from 'types/render';

export function validateDrop(trigger: DragTriggerEvent, calendar: CalendarView): boolean {
  const { target, item, source } = trigger;

  if (!target) {
    return false;
  }

  const [hangar] = calendar.findLaneHangarIndex(source.lane);
  const [targetHangar, targetIndex] = calendar.findLaneHangarIndex(target);

  if (targetHangar === hangar) {
    const span = item.laneHeight;

    if (targetIndex + span > hangar.lines.length) {
      return false;
    }
  }

  return true;
}
