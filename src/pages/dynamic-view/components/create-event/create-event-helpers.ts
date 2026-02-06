import type { TransformedEventItem } from './create-event-types';
import type { EditFormSegment } from 'types';

export function transformEventSegmentionData(data: EditFormSegment[]): TransformedEventItem[] {
  const validItems = data
    .filter((item) => item.line && item.tat != null && item.dateIn)
    .map<TransformedEventItem>((item) => {
      const next: TransformedEventItem = {
        lineId: item.lineId || '',
        dateIn: item.dateIn ? item.dateIn.toISOString()?.split('T')[0] : '',
        tat: Number(item.tat),
        comments: item.comments ?? '',
      };

      if (item.id) {
        next.id = item.id;
      }

      return next;
    });

  return validItems;
}

export function extractOptionsValue(items: { value?: string }[] = []): string[] {
  return items.filter((item) => !!item.value).map((item) => item.value as string);
}

export function getShortMessage(message: string | string[]): string {
  const str = Array.isArray(message) ? message[0] : message;

  return str.split(' for')[0];
}
// test comment to be able to commit
