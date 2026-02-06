import type { DeepPartial } from 'react-hook-form';
import type { DynamicViewLine, Event, EventSegment, Hangars } from 'types';

function addDays(d: Date, days: number): Date {
  const newDate = new Date(d);

  newDate.setDate(newDate.getDate() + days);

  return newDate;
}

const today = new Date();

function fakeSegment(segData: DeepPartial<EventSegment> = {}): EventSegment {
  return {
    comments: '',
    dateIn: segData.dateIn ?? today,
    tat: segData.tat ?? 10,
    eventId: segData.eventId ?? '',
    id: segData.id ?? '',
    lineId: segData.lineId ?? '',
  };
}

function fakeEvent(evtData: DeepPartial<Event> = {}): Event {
  const flags = evtData.flags ?? {};

  return {
    id: evtData.id ?? crypto.randomUUID(),
    name: evtData.name ?? 'Fake Event',
    hangar: evtData.hangar ?? 'H1',
    line: evtData.line ?? 'L1',
    lineId: evtData.lineId ?? 'line-1',
    initialDate: evtData.initialDate ?? addDays(today, -5),
    endDate: evtData.endDate ?? addDays(today, 5),
    fleetSize: evtData.fleetSize ?? 1,
    customerBackgroundColor: evtData.customerBackgroundColor ?? '#000000',
    categoryEndProbability: evtData.categoryEndProbability ?? 0,
    fleetType: evtData.fleetType ?? 'Fleet',
    checkType: evtData.checkType ?? 'C1+C2',
    flags: {
      financial: flags.financial ?? [],
      operational: flags.operational ?? [],
      commercial: flags.commercial ?? [],
      other: flags.other ?? [],
    },
    eventSegments:
      evtData.eventSegments?.map((seg) =>
        fakeSegment({
          ...seg,
          eventId: evtData.id,
          lineId: evtData.lineId,
        }),
      ) ?? [],
  } as Event;
}

function fakeLane(lData: DeepPartial<DynamicViewLine> = {}): DynamicViewLine {
  return {
    id: lData.id ?? 'l1',
    name: lData.name ?? 'Lane',
    code: lData.code ?? 'L1',
    lineHeight: lData.lineHeight ?? 1,
    order: lData.order ?? 1,
    events:
      lData.events?.map((evt) =>
        fakeEvent({
          ...evt,
          line: lData.id ?? 'l1',
          lineId: lData.id ?? 'l1',
        }),
      ) ?? [],
  };
}

function fakeHangar(hData: DeepPartial<Hangars> = {}): Hangars {
  return {
    id: hData.id ?? 'h1',
    code: hData.code ?? 'H1',
    name: hData.name ?? 'Hangar',
    lines: hData.lines?.map(fakeLane) ?? [],
    blockRestrictions: [],
    order: hData.order ?? 1,
  };
}

export const renderUtil = {
  fakeSegment,
  fakeEvent,
  fakeHangar,
};
