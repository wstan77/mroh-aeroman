import { renderUtil } from '../../tests/render-util';
import { EventView } from '../event-view';

import { LaneView } from './lane-view';

import type { Event } from 'types';

const formatDate = (date: Date) => date.toISOString().split('T')[0];

describe('Lane View test', () => {
  it('Should arrange overlapping items correctly in 3 levels', () => {
    const events: Event[] = [];

    for (let month = 0; month < 2; month++) {
      for (let day = 1; day < 4; day++) {
        const initialDate = new Date(2025, month, day);
        const monthName = initialDate.toLocaleString('default', { month: 'short' });
        const endDate = new Date(2025, month, day + 5);

        events.push(
          renderUtil.fakeEvent({
            name: `Event ${monthName} ${day}`,
            initialDate: formatDate(initialDate),
            endDate: formatDate(endDate),
          }),
        );
      }
    }

    const lane = new LaneView({
      id: '',
      code: '',
      name: '',
      lineHeight: 1,
      events: events.map((event) => new EventView(event)),
      order: 0,
    });

    lane.arrangeEvents();

    const levels = lane.levels;

    expect(levels.length).toBe(3);

    for (const level of levels) {
      expect(level.length).toBe(2);
    }
  });

  it('Should arrange non-overlapping monthly events in a single level', () => {
    const events: Event[] = [];
    const months = 12;

    for (let month = 0; month < months; month++) {
      const initialDate = new Date(2025, month, 1);
      const endDate = new Date(2025, month, 11);
      const monthName = initialDate.toLocaleString('default', { month: 'short' });

      events.push(
        renderUtil.fakeEvent({
          name: `Event ${monthName}`,
          initialDate: formatDate(initialDate),
          endDate: formatDate(endDate),
        }),
      );
    }

    const lane = new LaneView({
      id: '',
      code: '',
      name: '',
      lineHeight: 1,
      events: events.map((event) => new EventView(event)),
      order: 0,
    });

    lane.arrangeEvents();

    const levels = lane.levels;

    expect(levels.length).toBe(1);
    expect(levels[0].length).toBe(months);
  });

  it('Should place the event with the longest duration on top when events share the same start date', () => {
    const initialDate = new Date(2025, 0, 1);
    const events: Event[] = [
      renderUtil.fakeEvent({ name: 'Short', initialDate: formatDate(initialDate), endDate: formatDate(new Date(2025, 0, 3)) }),
      renderUtil.fakeEvent({ name: 'Medium', initialDate: formatDate(initialDate), endDate: formatDate(new Date(2025, 0, 6)) }),
      renderUtil.fakeEvent({ name: 'Long', initialDate: formatDate(initialDate), endDate: formatDate(new Date(2025, 0, 11)) }),
    ];

    const lane = new LaneView({
      id: '',
      code: '',
      name: '',
      lineHeight: 1,
      events: events.map((event) => new EventView(event)),
      order: 0,
    });

    lane.arrangeEvents();

    const levels = lane.levels;

    expect(levels[0][0].event.name).toBe('Long');
    expect(levels[1][0].event.name).toBe('Medium');
    expect(levels[2][0].event.name).toBe('Short');
  });

  it('Should sort events by fleetSize in ascending order when they share the same start date', () => {
    const initialDate = new Date(2025, 0, 1);
    const endDate = new Date(2025, 0, 5);

    const events: Event[] = [
      renderUtil.fakeEvent({
        name: 'Large Fleet',
        initialDate: formatDate(initialDate),
        endDate: formatDate(endDate),
        fleetSize: 100,
      }),
      renderUtil.fakeEvent({
        name: 'Medium Fleet',
        initialDate: formatDate(initialDate),
        endDate: formatDate(endDate),
        fleetSize: 50,
      }),
      renderUtil.fakeEvent({
        name: 'Small Fleet',
        initialDate: formatDate(initialDate),
        endDate: formatDate(endDate),
        fleetSize: 10,
      }),
    ];

    const lane = new LaneView({
      id: '',
      code: '',
      name: '',
      lineHeight: 1,
      events: events.map((event) => new EventView(event)),
      order: 0,
    });

    lane.arrangeEvents();

    const levels = lane.levels;

    expect(levels[0][0].event.name).toBe('Small Fleet');
    expect(levels[1][0].event.name).toBe('Medium Fleet');
    expect(levels[2][0].event.name).toBe('Large Fleet');
  });
});
