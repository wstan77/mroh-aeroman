import type { CopyEventDataResult } from './dynamic-view-calendar-types';
import type { useReactMutate } from 'hooks';
import type { CalendarView } from 'render/calendar/calendar-view';
import type { EditFormData } from 'types';
import type { DynamicViewLine, Event, FlatLine, Hangars } from 'types/api/dynamic-view/dynamic-view';
import type { FlatHangar, ViewHangar } from 'types/render';

export function generateMonths(monthsToShow: number, currentDate = new Date()) {
  return Array.from({ length: monthsToShow }, (_, i) => {
    const startMonth = currentDate.getMonth();
    const startYear = currentDate.getFullYear();
    const monthIndex = (startMonth + i) % 12;
    const yearOffset = Math.floor((startMonth + i) / 12);

    return { month: monthIndex, year: startYear + yearOffset };
  });
}

export const fleetData: Record<string, number> = {
  airbusA300: 2,
  airbusA330: 2,
  airbusA350: 2.5,
  boeingB747: 2,
  boeingB767: 2,
  boeingB777: 2.5,
  boeingB787Aem: 2.5,
  boeingB787Rng: 2,
};

export function filterHangarsByEventId(hangars: Hangars[], eventId: string) {
  return hangars.map((hangar) => ({
    ...hangar,
    lines: hangar.lines.map((line) => {
      const matchingEvent = line.events.find((event) => event.id === eventId);

      return {
        ...line,
        events: matchingEvent ? [matchingEvent] : [],
      };
    }),
  }));
}

export function findEventInHangars(hangars: ViewHangar[], eventId: string): Event | null {
  for (const hangar of hangars) {
    for (const line of hangar.lines) {
      const eventFound = line.events.find((evt) => evt.id === eventId);

      if (eventFound) {
        return eventFound.event;
      }
    }
  }

  return null;
}

export async function getCopyEventData(params: {
  eventIds: string[];
  mutateAsync: ReturnType<typeof useReactMutate>['mutateAsync'];
  url: string;
  sessionId?: string | null;
}): Promise<CopyEventDataResult> {
  const { eventIds, mutateAsync, url, sessionId } = params;

  if (!Array.isArray(eventIds) || eventIds.length === 0) {
    return {
      successes: [],
    };
  }

  const requests = eventIds.map((id) =>
    mutateAsync({
      url: `${url}${id}`,
      method: 'GET',
      headers: {
        ...(sessionId ? { 'X-Session-ID': sessionId } : {}),
      },
      timeout: 120000,
    })
      .then((resp) => ({ id, resp }))
      .catch((error) => ({ id, error })),
  );

  const settled = await Promise.allSettled(requests);

  const successes: EditFormData[] = [];
  const failures: { id: string; reason: string }[] = [];

  for (const item of settled) {
    if (item.status === 'fulfilled') {
      const { id, resp } = item.value as { id: string; resp?: any; error?: any };

      if (resp && 'data' in resp && resp.data) {
        successes.push(resp.data as EditFormData);
      } else {
        failures.push({ id, reason: 'ERROR' });
      }
    } else {
      // Rejected del then/catch of the individual request
      failures.push({ id: 'unknown', reason: 'unknown' });
    }
  }

  return { successes, failures };
}

export function flattenLinesInGivenOrder(hangars: FlatHangar[]): FlatLine[] {
  let index = 0;

  const result: FlatLine[] = [];

  for (const h of hangars) {
    const lines = h.lines ?? [];

    for (const ln of lines) {
      result.push({
        index: index++,
        hangarId: h.id,
        hangarName: h.name,
        hangarOrder: h.order,
        lineId: ln.id,
        lineName: ln.name,
        lineCode: ln.code,
        lineOrder: ln.order,
        events: ln.events ?? [],
        lineHeight: ln.lineHeight,
      });
    }
  }

  return result;
}

export function getEventIdsFromHangar(hangar: Hangars): string[] {
  return getEventIdsFromLines(hangar.lines);
}

export function getEventIdsFromLines(lines: DynamicViewLine[]): string[] {
  return lines.flatMap((line: DynamicViewLine) => line.events.map((evt: Event) => evt.id));
}

export function haveSameCustomerId(calendar: CalendarView): boolean {
  const { selected } = calendar;

  if (!selected || selected.length === 0) {
    return false;
  }

  const firstCustomerId = selected[0].item.event?.customerCode;

  if (!firstCustomerId) {
    return false;
  }

  return selected.every((sel) => sel.item.event?.customerCode === firstCustomerId);
}
