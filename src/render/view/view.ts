import type { Bounds, Point, Rect } from 'types/render';
import type { MouseTrigger } from 'types/trigger';

export abstract class View {
  private readonly _bounds: Bounds;

  constructor(bounds: Bounds) {
    this._bounds = bounds;
  }

  public abstract get children(): Iterable<View>;

  public get bounds(): Readonly<Bounds> {
    return this._bounds;
  }

  public get width(): number {
    return this._bounds.end - this._bounds.start;
  }

  public get height(): number {
    return this._bounds.bottom - this._bounds.top;
  }

  public get x(): number {
    return this._bounds.start;
  }

  public get y(): number {
    return this._bounds.top;
  }

  public get end(): number {
    return this._bounds.end;
  }

  public get bottom(): number {
    return this._bounds.bottom;
  }

  public setSize(w: number, h: number): void {
    this._bounds.end = this._bounds.start + w;
    this._bounds.bottom = this._bounds.top + h;
  }

  public setLocation(x: number, y: number): void {
    const w = this.width;

    this._bounds.start = x;
    this._bounds.end = this._bounds.start + w;

    const h = this.height;

    this._bounds.top = y;
    this._bounds.bottom = y + h;
  }

  public contains(evt: MouseEvent): boolean;
  public contains(point: Point): boolean;
  public contains(point: Point | MouseEvent): boolean {
    let xVal: number;
    let yVal: number;

    if (point instanceof MouseEvent) {
      xVal = point.offsetX;
      yVal = point.offsetY;
    } else {
      xVal = point.x;
      yVal = point.y;
    }

    const inX = xVal >= this.x && xVal < this._bounds.end;
    const inY = yVal >= this.y && yVal < this._bounds.bottom;

    return inX && inY;
  }

  public intersects(v: View): boolean {
    const xOverlap = this.x < v.bounds.end && this._bounds.end > v.x;
    const yOverlap = this.y < v.bounds.bottom && this._bounds.bottom > v.y;

    return xOverlap && yOverlap;
  }

  public overlapsRegion(rect: Rect): boolean {
    const xOverlap = this.x < rect.x + rect.width && this._bounds.end > rect.x;
    const yOverlap = this.y < rect.y + rect.height && this._bounds.bottom > rect.y;

    return xOverlap && yOverlap;
  }

  public onMouseMove(trigger: MouseTrigger): void {
    for (const child of this.children) {
      if (child.contains(trigger.point)) {
        trigger.target = child;
        child.onMouseMove(trigger);

        return;
      }
    }

    trigger.target = this;
  }

  public onContextMenu(trigger: MouseTrigger): void {
    for (const child of this.children) {
      if (child.contains(trigger.point)) {
        trigger.target = child;
        child.onContextMenu(trigger);

        return;
      }
    }

    trigger.target = this;
  }
}
