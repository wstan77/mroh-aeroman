import { CalendarView } from './calendar/calendar-view';
import { HangarView } from './hangar/hangar-view';
import { LaneView } from './lane/lane-view';

import type { EventView } from './event-view';
import type { DragTriggerEvent, FlatHangar, LaneWithIndex } from 'types/render';

export function patchElements(dragged: DragTriggerEvent[], hangars: HangarView[]): DragTriggerEvent[] {
  const result: DragTriggerEvent[] = [];

  for (const drag of dragged) {
    if (patchItem(drag, hangars)) {
      result.push(drag);
    }
  }

  return result;
}

export function patchItem(drag: DragTriggerEvent, hViews: HangarView[]): boolean {
  const pair = findItemByLane(drag.item, hViews);

  if (!Array.isArray(pair)) {
    return false;
  }

  const [item, lane] = pair;
  const newSource = findLaneIndexById(hViews, lane);

  if (!newSource) {
    return false;
  }

  lane.detach(item);
  drag.source = newSource;
  drag.target = null;

  updateInstance(drag.item, item);

  return true;
}

export function sortLanes(hangars: FlatHangar[]): HangarView[] {
  hangars.sort((a, b) => a.order - b.order);

  for (const hangar of hangars) {
    hangar.lines.sort((a, b) => a.order - b.order);
  }

  return hangars.map((h) => new HangarView(h));
}

function findLaneIndexById(hangars: HangarView[], sourceLane: LaneView): LaneWithIndex | null {
  let index = 0;

  for (const hangar of hangars) {
    for (const lane of hangar.lines) {
      if (lane.id === sourceLane.id) {
        return { lane, index };
      }

      index++;
    }
  }

  return null;
}

/** returns the new instance of the item based on the id */
function findItemByLane(item: EventView, hangars: HangarView[]): [EventView, LaneView] | undefined {
  const laneId = item.event.lineId;

  for (const hangar of hangars) {
    for (const lane of hangar.lines) {
      if (lane.id === laneId) {
        const event = lane.events.find((e) => e.id === item.id);

        if (!event) {
          return undefined;
        }

        return [event as EventView, lane];
      }
    }
  }
}

function updateInstance(old: EventView, newItem: EventView): void {
  const oldParent = old.parent;
  const newParent = newItem.parent as LaneView;

  old.event = newItem.event;

  if (oldParent instanceof CalendarView) {
    // means its being dragged and floating over
    newItem.parent = oldParent;
  }

  if (oldParent instanceof LaneView) {
    // means it's being resized or just selected
    newParent.attach(old);
  }
}
