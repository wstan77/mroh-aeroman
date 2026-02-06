import { layout } from '../layout.ts';
import { truncateName } from '../util/util.ts';

import { colors } from './color.ts';
import { font } from './font.ts';
import { drawItem } from './item-draw';

import type { CalendarView } from '../calendar/calendar-view';
import type { HangarView } from '../hangar/hangar-view';
import type { LaneView } from '../lane/lane-view';
import type { RestrictionView } from '../restriction/restriction-view';
import type { RenderCtx } from 'types/render';

export function drawCalendar(ctx: RenderCtx, calendar: CalendarView): void {
  const x = calendar.x;
  const y = calendar.y;
  const { hangar } = layout;
  const height = calendar.height;

  // background
  ctx.fillStyle = colors.calendar.bg;
  ctx.fillRect(x, y, calendar.width, height);

  const months = calendar.span.length;
  const xOffset = x + layout.headerWidth;
  const totalDays = calendar.span.reduce((count, month) => count + month.days, 0);
  const pxPerDay = (calendar.width - xOffset) / totalDays;

  ctx.strokeStyle = colors.lane.stroke;

  let monthOffset = 0;

  for (const month of calendar.span) {
    ctx.beginPath();
    ctx.moveTo(x + xOffset + monthOffset, y);
    ctx.lineTo(x + xOffset + monthOffset, y + height);
    ctx.stroke();

    monthOffset += month.days * pxPerDay;
  }

  // first pass draw horizontal lane lines
  for (const lane of calendar.lanes) {
    drawLane(ctx, lane);
  }

  // Today Line

  if (calendar.today) {
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = 'red';
    ctx.lineWidth = 2;
    ctx.moveTo(calendar.today, y);
    ctx.lineTo(calendar.today, y + height);
    ctx.stroke();
    ctx.restore();
  }

  // second pass draw items
  for (const lane of calendar.lanes) {
    const monthSpan = lane.span.length;

    for (const restriction of lane.restrictions) {
      drawRestriction(ctx, restriction);
    }

    // iterate over the levels to make sure deeper levels are overlaid on shallower levels
    for (const level of lane.levels) {
      for (const item of level) {
        drawItem(ctx, item, monthSpan);
      }
    }
  }

  for (const selected of calendar.selected) {
    drawItem(ctx, selected.item, months);
  }

  // lane header
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, layout.headerWidth, height);

  // hangar-lane divider
  ctx.strokeStyle = colors.calendar.divider;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + hangar.header.width, y);
  ctx.lineTo(x + hangar.header.width, calendar.bottom);
  ctx.stroke();

  // third pass draw hangar headers and drag selection area
  for (const hangar of calendar.hangars) {
    drawHangar(ctx, hangar);
  }

  for (const lane of calendar.lanes) {
    if (lane.dragVector) {
      // Draw a semi-transparent white rounded rectangle with light gray border from dragVector[0] to dragVector[1]
      const [start, end] = lane.dragVector;
      const minX = Math.min(start.x, end.x);
      const minY = Math.min(start.y, end.y);
      const maxX = Math.max(start.x, end.x);
      const maxY = Math.max(start.y, end.y);
      const radius = 12;
      const width = maxX - minX;
      const height = maxY - minY;

      ctx.save();
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#777474';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(minX, minY, width, height, radius);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#000';

  const closure = calendar.closureRect;

  ctx.fillRect(closure.x, closure.y, closure.width, closure.height);
  ctx.restore();
}

export function drawHangar(ctx: RenderCtx, hangar: HangarView): void {
  const header = layout.hangar.header;
  const bounds = hangar.bounds;

  ctx.fillStyle = colors.hangar.bg;
  ctx.strokeStyle = colors.hangar.stroke;
  ctx.lineWidth = 1;

  // bottom line
  ctx.beginPath();
  ctx.moveTo(bounds.start, bounds.bottom);
  ctx.lineTo(bounds.end, bounds.bottom);
  ctx.stroke();

  ctx.fillStyle = font.hangar.color;
  ctx.font = font.hangar.family;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const text = truncateName(hangar.code || hangar.name);
  const xOffset = header.width / 2;
  const yOffset = hangar.y + hangar.height / 2;

  ctx.fillText(text, xOffset, yOffset);

  for (const lane of hangar.lines) {
    const laneOffset = lane.y + lane.height / 2;

    ctx.fillStyle = font.lane.color;
    ctx.font = font.lane.family;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const text = truncateName(lane.code || lane.name);
    const xOffset = header.width + layout.laneHeaderWidth / 2;

    ctx.fillText(text, xOffset, laneOffset);
  }
}

export function drawLane(ctx: RenderCtx, lane: LaneView): void {
  const yOffset = lane.y + lane.height / 2;

  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(lane.x, yOffset);
  ctx.lineTo(lane.end, yOffset);
  ctx.stroke();
  ctx.setLineDash([]);

  for (const restriction of lane.restrictions) {
    drawRestriction(ctx, restriction);
  }

  // Bottom edge
  ctx.strokeStyle = colors.lane.stroke;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(lane.x, lane.bottom);
  ctx.lineTo(lane.end, lane.bottom);
  ctx.stroke();
}

export function drawRestriction(ctx: RenderCtx, res: RestrictionView): void {
  ctx.save();

  const padding = 9;
  const title = 'BLOCK RESTRICTION';
  const subtitle = (res.blockRestrictionInfo?.description ?? '').trim();

  const x = res.x;
  const y = res.y;
  const w = res.width;
  const h = res.height;

  const innerW = Math.max(0, w - padding * 2);
  const innerH = Math.max(0, h - padding * 2);
  const lineGap = 6;

  function wrapLines(fontSpec: string, text: string, maxWidth: number): string[] | null {
    ctx.font = fontSpec;

    const words = text.split(/\s+/).filter(Boolean);

    if (words.length === 0) {
      return [];
    }

    const lines: string[] = [];

    let curr = words[0];

    if (ctx.measureText(curr).width > maxWidth) {
      return null;
    }

    for (let i = 1; i < words.length; i++) {
      const test = `${curr} ${words[i]}`;

      if (ctx.measureText(test).width <= maxWidth) {
        curr = test;
      } else {
        lines.push(curr);
        curr = words[i];

        if (ctx.measureText(curr).width > maxWidth) {
          return null;
        }
      }
    }

    lines.push(curr);

    return lines;
  }

  const titleSizes = [12, 9, 7];
  const subtitleSizes = [12, 9, 7];

  let chosen: {
    titlePx: number;
    subPx: number | null;
    titleLines: string[];
    subLines: string[];
    totalH: number;
  } | null = null;

  for (const tPx of titleSizes) {
    const tFont = `bold ${tPx}px Arial`;
    const tLines = wrapLines(tFont, title, innerW);

    if (!tLines) {
      continue;
    }

    const tLH = tPx + 2;

    if (subtitle) {
      for (const sPx of subtitleSizes) {
        const sFont = `${sPx}px Arial`;
        const sLines = wrapLines(sFont, subtitle, innerW);

        if (!sLines) {
          continue;
        }

        const sLH = sPx + 2;
        const totalH = tLines.length * tLH + lineGap + sLines.length * sLH;

        if (totalH <= innerH) {
          chosen = { titlePx: tPx, subPx: sPx, titleLines: tLines, subLines: sLines, totalH };
          break;
        }
      }
    } else {
      const totalH = tLines.length * tLH;

      if (totalH <= innerH) {
        chosen = { titlePx: tPx, subPx: null, titleLines: tLines, subLines: [], totalH };
      }
    }

    if (chosen) {
      break;
    }
  }

  ctx.fillStyle = colors.restriction.bg;
  ctx.fillRect(x, y, w, h);

  if (!chosen) {
    ctx.restore();

    return;
  }

  const textX = x + padding;
  const startY = y + (h - chosen.totalH) / 2;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#FFFFFF';

  ctx.font = `bold ${chosen.titlePx}px Arial`;

  const tLH = chosen.titlePx + 2;

  let cy = startY;

  for (const line of chosen.titleLines) {
    ctx.fillText(line, textX, cy, innerW);
    cy += tLH;
  }

  if (chosen.subPx) {
    cy += lineGap;
    ctx.font = `${chosen.subPx}px Arial`;

    const sLH = chosen.subPx + 2;

    for (const line of chosen.subLines) {
      ctx.fillText(line, textX, cy, innerW);
      cy += sLH;
    }
  }

  ctx.restore();
}
