import { SegmentView } from 'render/segment/segment-view';

// eslint-disable-next-line import/extensions
import flagUrl from 'assets/icons/flag.svg';
// eslint-disable-next-line import/extensions
import pinUrl from 'assets/icons/pinned.svg';

import { layout } from '../layout';
import { resourceManager } from '../resource/resource';

import { font } from './font';

import type { ItemView, Point, RenderCtx } from 'types/render';

const FLAG_SIZE = 14; // diameter of the flag circle
const FLAG_GAP = 2; // spacing between flags
const PIN_SIZE = 10;

function drawFlagsInline(ctx: RenderCtx, origin: Point, item: ItemView): void {
  const pad = layout.event.padding;

  const flags = item.flags;

  const MAX_ICONS = 10;

  if (flags.length === 0) {
    return;
  }

  const remainingWidth = item.end - pad.x * 2 - origin.x;
  const availableWidth = Math.max(0, remainingWidth);
  const slotWidth = FLAG_SIZE + FLAG_GAP;
  const flagsThatFit = Math.floor(availableWidth / slotWidth);

  if (flagsThatFit < 2) {
    ctx.save();

    const centerYCircle = origin.y - 7;

    const flagSize = FLAG_SIZE / 2;
    const fontSize = 7;
    const text = String(flags.length);

    ctx.font = `${fontSize}px Aptos`;

    const textMetrics = ctx.measureText(text);
    const textWidth = textMetrics.width;
    const totalContentWidth = textWidth + flagSize;
    const bubbleRadius = totalContentWidth / 1.5;
    const cx = item.end + 5;

    ctx.fillStyle = '#F3EAC4';
    ctx.beginPath();
    ctx.arc(cx, centerYCircle, bubbleRadius, 0, Math.PI * 2);
    ctx.fill();

    const textX = cx - totalContentWidth / 2 + textWidth / 2;

    ctx.fillStyle = '#000000';

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, textX, centerYCircle);

    const imgX = textX + textWidth / 2;
    const imgY = centerYCircle - flagSize / 2;
    const image = resourceManager.getBitmapByUrl(flagUrl);

    if (image) {
      ctx.drawImage(image, imgX, imgY, flagSize, flagSize);
    }

    ctx.restore();

    return;
  }

  let visibleSlots = flagsThatFit;

  if (flags.length < visibleSlots) {
    visibleSlots = flags.length;
  }

  if (visibleSlots > MAX_ICONS) {
    visibleSlots = MAX_ICONS;
  }

  const bubbleRadius = FLAG_SIZE / 2;
  const willOverflow = flags.length > flagsThatFit;
  const start = item.end - pad.x - visibleSlots * slotWidth;
  const shouldDisplayOverflowBubble = flags.length > MAX_ICONS;

  ctx.save();

  const flagsToRenderCount = willOverflow ? visibleSlots - 1 : visibleSlots;

  for (let i = 0; i < flagsToRenderCount; i++) {
    const flag = flags[i];
    const cx = start + bubbleRadius + i * slotWidth;

    if (flag.type === 'financial') {
      ctx.fillStyle = '#FFE4E4';
    } else {
      ctx.fillStyle = '#F3EAC4';
    }

    ctx.beginPath();
    ctx.arc(cx, origin.y, bubbleRadius, 0, Math.PI * 2);
    ctx.fill();

    const image = resourceManager.getBitmapByUrl(flag.imgUrl);

    if (image) {
      const IMAGE_SCALE = 0.7;
      const imageSize = FLAG_SIZE * IMAGE_SCALE;
      const drawX = cx - imageSize / 2;
      const drawY = origin.y - imageSize / 2;

      ctx.drawImage(image, drawX, drawY, imageSize, imageSize);
    }
  }

  if (willOverflow || shouldDisplayOverflowBubble) {
    const cx = item.end - pad.x - bubbleRadius;
    const remainingFlags = flags.length - visibleSlots + 1;

    ctx.fillStyle = '#F3EAC4';
    ctx.beginPath();
    ctx.arc(cx, origin.y, bubbleRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#262626';
    ctx.font = '8px Aptos';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`+${remainingFlags}`, cx, origin.y);
  }

  ctx.restore();
}

function getFontSize(item: ItemView, monthSpan: number) {
  if (monthSpan > 24) {
    if (item.tat <= 20) {
      return null;
    }

    if (item.tat <= 30) {
      return font.event.small;
    }

    if (item.tat <= 59) {
      return font.event.medium;
    }

    return font.event.large;
  }

  // 13 to 24 months
  if (monthSpan > 12) {
    if (item.tat <= 10) {
      return null;
    }

    if (item.tat <= 20) {
      return font.event.small;
    }

    if (item.tat <= 30) {
      return font.event.medium;
    }

    return font.event.large;
  }

  // 12 or fewer months
  if (item.tat <= 5) {
    return null;
  }

  if (item.tat <= 9) {
    return font.event.small;
  }

  if (item.tat <= 20) {
    return font.event.medium;
  }

  return font.event.large;
}

function truncateWithEllipsis(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (!text) {
    return '';
  }

  if (ctx.measureText(text).width <= maxWidth) {
    return text;
  }

  const ellipsis = '…';

  if (ctx.measureText(ellipsis).width > maxWidth) {
    return '';
  }

  let lo = 0;
  let hi = text.length;

  while (lo < hi) {
    const mid = Math.floor((lo + hi + 1) / 2);
    const candidate = text.slice(0, mid) + ellipsis;

    if (ctx.measureText(candidate).width <= maxWidth) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }

  return text.slice(0, lo) + ellipsis;
}

function drawMultilineInBoxWithFlags(
  ctx: RenderCtx,
  lines: ReadonlyArray<string>,
  item: ItemView,
  config: {
    lineGap?: number;
    align?: CanvasTextAlign;
    baseline?: CanvasTextBaseline;
    fontSize: number;
  },
): void {
  const pads = layout.event.padding;

  const x = item.x + pads.x;
  const y = item.y + pads.y;
  const w = item.width - pads.x * 2;
  const h = item.height - pads.y * 2;

  const { lineGap = 2, align = 'left', baseline = 'top', fontSize } = config;
  const lineHeight = fontSize + lineGap;

  const maxLines = Math.max(1, Math.floor(h / lineHeight));
  const clipped = lines.slice(0, maxLines);

  if (clipped.length < lines.length) {
    const last = clipped[clipped.length - 1] ?? '';
    const lastWithEllipsis = last ? truncateWithEllipsis(ctx, last, w) || '…' : '…';

    clipped[clipped.length - 1] = lastWithEllipsis;
  }

  const prepared = clipped.map((t) => truncateWithEllipsis(ctx, t, w));
  let baseTextX: number;

  if (align === 'center') {
    baseTextX = x + w / 2;
  } else if (align === 'right') {
    baseTextX = x + w;
  } else {
    baseTextX = x;
  }

  ctx.textAlign = align;
  ctx.textBaseline = baseline;

  if (prepared.length > 0) {
    const first = prepared[0] ?? '';
    const firstX = baseTextX;

    const metrics = ctx.measureText(first);
    const textWidth = metrics.width;

    let textEndX: number;

    if (align === 'left') {
      textEndX = baseTextX + textWidth;
    } else if (align === 'right') {
      textEndX = baseTextX;
    } else {
      // center

      textEndX = baseTextX + textWidth / 2;
    }

    ctx.fillText(first, firstX, y);

    let flagOffset = textEndX;

    if (item.isPinned) {
      drawPinned(ctx, item, textWidth + FLAG_GAP);
      flagOffset += PIN_SIZE + 2 * FLAG_GAP;
    }

    drawFlagsInline(ctx, { x: flagOffset, y: y + lineHeight / 2 }, item);

    for (let i = 1; i < prepared.length; i++) {
      const t = prepared[i] ?? '';
      const ly = y + 4 + i * lineHeight;

      ctx.fillText(t, baseTextX, ly);
    }
  }
}

function extractFontSizePx(font: string): number | null {
  // eslint-disable-next-line security/detect-unsafe-regex, sonarjs/slow-regex
  const m = font.match(/(\d+(\.\d+)?)px/);

  return m ? Number.parseFloat(m[1]) : null;
}

export function drawItem(ctx: RenderCtx, item: ItemView, monthSpan: number): void {
  ctx.save();

  if (item.dimmed) {
    ctx.globalAlpha = 0.5;
  }

  if (item.selected) {
    drawSelectionGlow(ctx, item);
  }

  drawBaseRect(ctx, item);
  drawCategoryAndBorder(ctx, item);

  const fontSize = getFontSize(item, monthSpan);

  if (fontSize !== null) {
    ctx.fillStyle = fontSize.color;
    ctx.font = fontSize.family;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const eventTexts: string[] = [item.event.customerCode, item.event.fleetType];

    if (item.event.tailNumber) {
      eventTexts.push(item.event.tailNumber);
    }

    if (item instanceof SegmentView) {
      eventTexts.push(item.segment.comments);
    }

    eventTexts.push(`${item.event.tat} days`);

    const fontSizePx = extractFontSizePx(fontSize.family);

    if (fontSizePx !== null) {
      const config = {
        lineGap: 4, // padding between lines
        align: 'left' as CanvasTextAlign,
        baseline: 'top' as CanvasTextBaseline,
        fontSize: fontSizePx,
      };

      if (item.dragging) {
        const start = item.initialDate.getDate();
        const end = item.endDate.getDate();
        const txt = `${start} - ${end}`;

        ctx.fillText(txt, item.x + item.width / 2, item.y + layout.event.minHeight / 2);
      } else {
        drawMultilineInBoxWithFlags(ctx, eventTexts, item, config);
      }
    }
  }

  ctx.restore();
}

function drawPinned(ctx: RenderCtx, item: ItemView, offset: number): void {
  const pin = resourceManager.getBitmapByUrl(pinUrl);
  const pad = layout.event.padding;

  if (pin) {
    const pinX = item.x + pad.x + offset;
    const pinY = item.y + pad.y;

    ctx.drawImage(pin, pinX, pinY, PIN_SIZE, PIN_SIZE);
  }
}

function drawBaseRect(ctx: CanvasRenderingContext2D, item: ItemView): void {
  const isDragging = item.dragging;

  ctx.fillStyle = isDragging ? 'rgba(255, 255, 255, 0.8)' : '#FFFFFF';

  if (item.selected) {
    ctx.shadowColor = 'rgba(0,69,207,0.90)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  } else {
    ctx.shadowColor = 'rgba(17, 24, 39, 0.15)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 16;
  }

  ctx.fillRect(item.x, item.y, item.width, item.height);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

const categoryBarHeight = 5;

function drawCategoryAndBorder(ctx: RenderCtx, item: ItemView) {
  // category bar
  const { event } = item;
  const { customerBackgroundColor, categoryEndProbability, border } = event;

  ctx.fillStyle = item.selected ? '#0323A4' : customerBackgroundColor;
  ctx.fillRect(item.x, item.y, item.width, categoryBarHeight);

  if (categoryEndProbability < 5) {
    return;
  }

  ctx.beginPath();

  // 6 to 100: color from BE
  ctx.strokeStyle = border?.color || '#000';
  ctx.setLineDash(border?.line === 'dash' ? [5, 5] : []); // dash | solid
  ctx.lineWidth = 2;
  ctx.strokeRect(item.x, item.y, item.width, item.height);
}

function drawSelectionGlow(ctx: RenderCtx, item: ItemView) {
  const glowColor = '#2196F3';
  const glowWidth: number = 8;

  ctx.save();
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = glowWidth;
  ctx.lineWidth = 2;
  ctx.strokeStyle = glowColor;
  ctx.strokeRect(item.x, item.y, item.width, item.height);
  ctx.restore();
}
