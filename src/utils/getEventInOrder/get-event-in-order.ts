import dayjs from 'dayjs';

import type { DynamicView, Event, Hangars } from 'types';

function getEventInOrder(input: DynamicView | Hangars[], limit = 5): Event[] {
  const hangars = Array.isArray(input) ? input : input.hangars;

  const toMillis = (d: Date | string | null | undefined): number => {
    if (!d) {
      return Number.NEGATIVE_INFINITY;
    }

    if (d instanceof Date) {
      const t = dayjs(d);

      return t.isValid() ? t.valueOf() : Number.NEGATIVE_INFINITY;
    }

    // string: ISO or "YYYY-MM-DD"
    // eslint-disable-next-line sonarjs/anchor-precedence, regexp/use-ignore-case
    if (d.includes('T') || /[zZ]|[+-]\d{2}:\d{2}$/.test(d)) {
      const t = dayjs(d);

      return t.isValid() ? t.valueOf() : Number.NEGATIVE_INFINITY;
    }

    const t = dayjs(d, 'YYYY-MM-DD', true);

    return t.isValid() ? t.valueOf() : Number.NEGATIVE_INFINITY;
  };

  const events = hangars
    .flatMap((h) => h.lines ?? [])
    .flatMap((l) => l.events ?? [])
    .filter(Boolean);

  return events
    .map((e) => ({ e, t: toMillis(e.initialDate) }))
    .filter((x) => x.t !== Number.NEGATIVE_INFINITY)
    .sort((a, b) => {
      if (b.t !== a.t) {
        return b.t - a.t;
      } // DESC  initialDate

      const ae = a.e;
      const be = b.e;

      const te = toMillis(be.endDate) - toMillis(ae.endDate);

      return te !== 0 ? te : String(ae.id).localeCompare(String(be.id));
    })
    .slice(0, limit)
    .map((x) => x.e);
}

export default getEventInOrder;
