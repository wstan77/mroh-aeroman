import { renderUtil } from '../../tests/render-util';

import { flatEvents } from './util';

const formatDate = (date: Date) => date.toISOString().split('T')[0];

describe('Render Util Test', () => {
  it('Should flat on same hangar events and segments to a single list', () => {
    const hangar = renderUtil.fakeHangar({
      lines: [
        { id: '1', name: 'Line 1' },
        { id: '2', name: 'Line 2' },
        { id: '3', name: 'Line 3' },
      ],
    });

    let counter = 1;

    for (const line of hangar.lines) {
      const event = renderUtil.fakeEvent({
        id: `event-${counter}`,
        name: `Event ${counter}`,
        hangar: hangar.id,
        initialDate: formatDate(new Date(2025, 0, counter)),
        endDate: formatDate(new Date(2025, 0, counter + 5)),
      });

      for (let j = 0; j < 3; j++) {
        const segment = renderUtil.fakeSegment({
          id: `segment-${counter}-${j}`,
          eventId: event.id,
          lineId: hangar.lines[j].id,
          dateIn: formatDate(new Date(2025, 0, counter + j)),
        });

        event.eventSegments.push(segment);
      }

      line.events.push(event);
      counter++;
    }

    const flat = flatEvents([hangar]);
    const flatLine = flat[0];

    expect(flat).toHaveLength(1);

    for (const line of flatLine.lines) {
      expect(line.events).toHaveLength(4);
    }
  });
});
