import type { Hangars } from 'types';

export function hasAtLeastOneEvent(hangars: Hangars[]): boolean {
  return hangars.some((hangar) => hangar.lines.some((line) => line.events.length > 0));
}

export default hasAtLeastOneEvent;
