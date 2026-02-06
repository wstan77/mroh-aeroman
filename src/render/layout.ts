import type { Event, FlagImage } from '../types';
import type { Month } from 'types/render';

const oneDay = 1000 * 60 * 60 * 24;
const baseFontSize = 9;
const minPxDay = 6;
const maxPxDay = 15;

const laneHeaderWidth = 33;
const headerWidth = laneHeaderWidth + 33;

export function getViewportBounds(months: Month[]) {
  const firstMonth = months[0];
  const lastMonth = months[months.length - 1];
  const viewportStart = new Date(firstMonth.year, firstMonth.month, 1);
  const viewportEnd = new Date(lastMonth.year, lastMonth.month + 1, 0);

  return { viewportStart, viewportEnd };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function daysBetween(start: Date, end: Date): number {
  const startDay = start.getTime();
  const endDay = end.getTime();
  const diff = endDay - startDay;

  return Math.abs(Math.floor(diff / oneDay));
}

export function extractFlags(events: Event): FlagImage[] {
  const { commercial = [], financial = [], operational = [], planning = [], other = [] } = events.flags;
  const flags: FlagImage[] = [];

  for (const flag of financial) {
    flags.push({ imgUrl: flag.url ?? '', type: 'financial', order: flag.order ?? 0 });
  }

  if (planning) {
    for (const flag of planning) {
      flags.push({ imgUrl: flag.url ?? '', type: 'operational', order: flag.order ?? 0 }); // planning flags use operational type
    }
  }

  for (const flag of operational) {
    flags.push({ imgUrl: flag.url ?? '', type: 'operational', order: flag.order ?? 0 });
  }

  for (const flag of commercial) {
    flags.push({ imgUrl: flag.url ?? '', type: 'commercial', order: flag.order ?? 0 });
  }

  for (const flag of other) {
    flags.push({ imgUrl: flag.url ?? '', type: 'other', order: flag.order ?? 0 });
  }

  return flags.sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0));
}

export const layout = {
  oneDay,
  laneHeaderWidth,
  headerWidth,
  minPxDay,
  maxPxDay,
  getViewportBounds,
  clamp,
  daysBetween,
  baseFontSize,
  hangar: {
    header: {
      width: 33,
    },
  },
  lane: {
    header: {
      width: 33,
    },
    padding: {
      y: 2,
    },
    line: {
      dash: [4, 4],
    },
  },
  event: {
    resizeInset: 4,
    minHeight: 72,
    resizeZone: 8,
    padding: {
      x: 4,
      y: 8,
    },
    border: {
      radius: 4,
    },
  },
} as const;
