import { layout } from 'render/layout';

import type { RenderCtx } from 'types/render';

export function drawRestrictionText(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  description: string,
) {
  const padding = 9;
  const maxTextWidth = width - padding * 2;
  const title = 'BLOCK RESTRICTION';
  const subtitle = description ?? '';

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#FFFFFF';

  const baseX = x + padding;

  const fontSizes = [12, 10, 8];
  let finalFontSize: number | null = null;
  let truncatedTitle = title;
  let truncatedSubtitle = subtitle;

  for (const size of fontSizes) {
    ctx.font = `bold ${size}px Arial`;

    let t = title;

    while (ctx.measureText(t).width > maxTextWidth && t.length > 3) {
      t = `${t.slice(0, -2)}…`;
    }

    ctx.font = `${size}px Arial`;

    let s = subtitle;

    while (ctx.measureText(s).width > maxTextWidth && s.length > 3) {
      s = `${s.slice(0, -2)}…`;
    }

    const totalHeight = size * 2 + 2;

    const visibleChars = `${t}${s}`.replace(/[^a-z0-9]/gi, '').length;

    // show text only if it has at least 5 characters and fits within the height
    if (t.length >= 5 && s.length >= 5 && visibleChars >= 5 && totalHeight <= height) {
      finalFontSize = size;
      truncatedTitle = t;
      truncatedSubtitle = s;
      break;
    }
  }

  if (finalFontSize) {
    const totalHeight = finalFontSize * 2 + 2;
    const baseY = y + (height - totalHeight) / 2;

    ctx.font = `bold ${finalFontSize}px Arial`;
    ctx.fillText(truncatedTitle, baseX, baseY);

    ctx.font = `${finalFontSize}px Arial`;
    ctx.fillText(truncatedSubtitle, baseX, baseY + finalFontSize + 2);
  }
}

function calcFontSize(ctx: RenderCtx, months: number): void {
  if (months <= 12) {
    ctx.font = 'bold 11px Aptos';

    return;
  }

  if (months <= 24) {
    ctx.font = 'bold 9px Aptos';

    return;
  }

  ctx.font = 'bold 7px Aptos';
}

export function drawHeaderMonths(
  ctx: CanvasRenderingContext2D,
  totalWidth: number,
  months: { month: number; year: number }[],
  monthWidths: number[],
  HEADER_HEIGHT: number,
) {
  const xBase = layout.headerWidth;

  // background
  ctx.fillStyle = '#f9f9f9';
  ctx.fillRect(0, 0, totalWidth, HEADER_HEIGHT);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(xBase, 0, totalWidth - xBase, HEADER_HEIGHT);

  // Bottom line
  ctx.beginPath();
  ctx.strokeStyle = '#E0E5F1';
  ctx.moveTo(xBase + 0.5, HEADER_HEIGHT - 0.5);
  ctx.lineTo(totalWidth + 0.5, HEADER_HEIGHT - 0.5);
  ctx.stroke();

  // Text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#626161';

  const sep = months.length > 12 ? ' ' : '-';
  let xOffset = xBase;

  calcFontSize(ctx, months.length);

  for (let index = 0; index < months.length; index++) {
    const { month, year } = months[index];
    const width = monthWidths[index] ?? 0;

    // Center of the text
    const xCenter = xOffset + width / 2;

    ctx.fillText(
      `${new Date(year, month).toLocaleString('en-US', { month: 'short' }).toUpperCase()}${sep}${year}`,
      xCenter,
      HEADER_HEIGHT / 2,
    );

    // Right separator of the month (pixel-aligned)
    const right = Math.round(xOffset + width) + 0.5;

    ctx.beginPath();

    ctx.strokeStyle = '#E0E5F1';
    ctx.moveTo(right, 0);
    ctx.lineTo(right, HEADER_HEIGHT);
    ctx.stroke();

    xOffset += width;
  }
}
