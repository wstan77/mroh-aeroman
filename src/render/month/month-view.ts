import { colors } from '../draw/color';
import { layout } from '../layout';
import { makeTimeSpan } from '../util/util';

import type { Month, Rect, RenderCtx, TimeSpan } from 'types/render';

export class MonthView {
  public readonly height = 24;
  public bounds: Rect;
  private span: TimeSpan;

  constructor() {
    this.span = makeTimeSpan(new Date(), 12);

    this.bounds = {
      x: 0,
      y: 0,
      width: 1200,
      height: this.height,
    };
  }

  public get pxPerDay(): number {
    const days = this.span.reduce((count, m) => count + m.days, 0);
    const temp = this.bounds.width / days;

    return layout.clamp(temp, layout.minPxDay, layout.maxPxDay);
  }

  public get width(): number {
    const days = this.span.reduce((count, m) => count + m.days, 0);

    return days * this.pxPerDay;
  }

  private drawTextCenter(ctx: RenderCtx, month: Month, xOffset: number): number {
    const text = `${month.shortName}-${month.year}`;
    const width = month.days * this.pxPerDay;
    const mid = xOffset + width / 2;
    const textY = this.bounds.y + this.height / 2;

    ctx.fillText(text, mid, textY);

    return width;
  }

  public render(ctx: RenderCtx): void {
    ctx.fillStyle = colors.months.bg;
    ctx.fillRect(this.bounds.x, this.bounds.y, this.bounds.width, this.height);

    let xOffset = this.bounds.x;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 11px Arial';
    ctx.fillStyle = colors.text.primary;
    ctx.strokeStyle = colors.lane.stroke;

    for (const month of this.span) {
      xOffset += this.drawTextCenter(ctx, month, xOffset);
      ctx.beginPath();
      ctx.moveTo(xOffset, this.bounds.y);
      ctx.lineTo(xOffset, this.bounds.y + this.height);
      ctx.stroke();
      ctx.closePath();
    }
  }
}
