import { TIME } from '../../constants/default.ts';
import { EventView } from '../event-view';
import { SegmentView } from '../segment/segment-view';

import type { Hangars } from 'types';
import type { FlatHangar, ItemView, Month, TimeSpan } from 'types/render';

type TempFlatMap = {
  [lineId: string]: ItemView[];
};

// todo: fix this technical debt, update endpoint to return flat events
/**
 * @mutates hangars - Modifies the input array structure irreversibly
 * @sideEffects Updates `events` property by also adding `SegmentEvent` to the array
 */
export function flatEvents(hangars: Hangars[]): FlatHangar[] {
  const temp: TempFlatMap = {};

  hangars.sort((a, b) => a.order - b.order);

  for (const hangar of hangars) {
    hangar.lines.sort((a, b) => a.order - b.order);

    for (const line of hangar.lines) {
      const mapped = line.events as unknown as ItemView[];

      for (let i = 0; i < line.events.length; i++) {
        const event = line.events[i];

        mapped[i] = new EventView(event);
      }

      temp[line.id] = mapped;
    }
  }

  // We are iterating over the same array we are adding elements
  for (const line of Object.values(temp)) {
    for (const event of line) {
      /* so, to avoid infinite loops, we break at the first non-event found
       * as the first segment is always after the last event
       */
      if (!(event instanceof EventView)) {
        break;
      }

      const e = event.event;
      const segments = e.eventSegments;

      for (const segment of segments) {
        const lane = temp[segment.lineId];

        if (lane) {
          lane.push(new SegmentView(e, segment));
        }
      }
    }
  }

  return hangars as unknown as FlatHangar[];
}

export function makeTimeSpan(startDate: Date, monthSpan: number): TimeSpan {
  const months: Month[] = [];
  const startYear = startDate.getFullYear();
  const startMonth = startDate.getMonth();
  const start = new Date(startYear, startMonth, 1);

  for (let i = startMonth; i < startMonth + monthSpan; i++) {
    start.setMonth(i);
    start.setDate(1);

    const year = start.getFullYear();
    const month = start.getMonth();
    const shortName = start.toLocaleString('default', { month: 'short' });

    start.setMonth(month + 1);
    start.setDate(0);

    const days = start.getDate();

    months.push({ month, year, shortName, days });

    // reset to the start month
    start.setFullYear(startYear);
    start.setMonth(startMonth);
    start.setDate(1);
  }

  return months;
}

export function truncateName(name: string): string {
  if (name.length <= 2) {
    return name;
  }

  return `${name.slice(0, 2)}…`;
}

export function updateEventDates(event: EventView, daysPx: number, origin: Date, offset: number): void {
  const start = event.initialDate;
  let daysOffset = (event.x - offset) * daysPx;

  start.setTime(origin.getTime() + daysOffset * TIME.ONE_DAY);
  start.setHours(0, 0, 0, 0);

  const end = event.endDate;

  daysOffset = (event.end - offset) * daysPx;
  end.setTime(origin.getTime() + daysOffset * TIME.ONE_DAY);
  end.setHours(0, 0, 0, 0);
}

export function parseYMDate(dateString: string): Date {
  const datePart = dateString.split('T')[0];

  const components = datePart.split('-').map(Number);

  if (components.length !== 3 || components.some(Number.isNaN)) {
    throw new Error(`Invalid date format ${dateString}. Expected YYYY-MM-DD.`);
  }

  const [year, month, day] = components;

  return new Date(year, month - 1, day);
}
