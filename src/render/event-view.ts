import { DragAnchor } from 'types/render';

import { TIME } from '../constants/default';

import { extractFlags, layout } from './layout';
import { parseYMDate } from './util/util';
import { View } from './view/view';

import type { ITriggerable, MouseTrigger } from '../types/trigger';
import type { CalendarView } from './calendar/calendar-view';
import type { LaneView } from './lane/lane-view';
import type { Event, FlagImage } from 'types';
import type { ItemView, Point } from 'types/render';

const empty: View[] = [];
// maximum number of flags to render (includes the "+N" counter as a logical "position")

export class EventView extends View implements ITriggerable {
  private _event: Event;
  private _start: Date;
  private _end: Date;
  private _selected = false;
  private _drag = false;
  public _disabled = false;
  private _parent: CalendarView | LaneView | undefined = undefined;
  private _flags: FlagImage[] = [];

  constructor(evt: Event) {
    super({ start: 0, top: 0, end: 100, bottom: layout.event.minHeight });
    // actually at this stage it's a string, but TS type annotations are wrong but to avoid refactor
    evt.initialDate = parseYMDate(evt.initialDate.toString());
    evt.endDate = parseYMDate(evt.endDate.toString());

    this._start = new Date(evt.initialDate);
    this._end = new Date(evt.endDate);
    this._event = evt;
    this._flags = extractFlags(evt);
  }

  public get children(): Readonly<View[]> {
    return empty;
  }

  public get event(): Event {
    return this._event;
  }

  public set event(evt: Event) {
    evt.initialDate = new Date(evt.initialDate);
    evt.endDate = new Date(evt.endDate);
    this._event = evt;
  }

  public get parent(): View | undefined {
    return this._parent;
  }

  public set parent(view: CalendarView | LaneView) {
    this._parent = view;
  }

  public get id(): string {
    return this._event.id;
  }

  public get fleetType(): string {
    return this._event.fleetType;
  }

  public get initialDate(): Date {
    return this._start;
  }

  public get endDate(): Date {
    return this._end;
  }

  public get dragging(): boolean {
    return this._drag;
  }

  public set dragging(value: boolean) {
    this._drag = value;
  }

  public get isPinned(): boolean {
    return this._event.isPinned;
  }

  public get flagsCount(): number {
    const { commercial = [], financial = [], operational = [], other = [] } = this._event.flags;

    return financial.length + operational?.length + commercial?.length + other.length;
  }

  public get flags(): FlagImage[] {
    return this._flags;
  }

  public get tat(): number {
    const start = this.initialDate;
    const end = this.endDate;
    const diffTime = Math.abs(end.getTime() - start.getTime());

    return Math.ceil(diffTime / TIME.ONE_DAY);
  }

  public get dimmed(): boolean {
    return this._disabled;
  }

  public set dimmed(value: boolean) {
    this._disabled = value;
  }

  public get laneHeight(): number {
    return this.event.height;
  }

  public get selected(): boolean {
    return this._selected;
  }

  public set selected(value: boolean) {
    this._selected = value;
  }

  private isInDragZone(p: Point): DragAnchor {
    const start = this.x + layout.event.resizeInset;
    const end = this.end - layout.event.resizeInset;

    if (p.x < start || p.x > end) {
      return DragAnchor.None;
    }

    const isNearLeft = p.x >= start && p.x < start + layout.event.resizeZone;

    if (isNearLeft) {
      return DragAnchor.Start;
    }

    const isNearRight = p.x < this.end && p.x > this.end - layout.event.resizeZone;

    if (isNearRight) {
      return DragAnchor.End;
    }

    return DragAnchor.Grab;
  }

  public overlaps(view: ItemView): boolean {
    const start = view.initialDate;
    const end = view.endDate;

    return this.initialDate <= end && this.endDate >= start;
  }

  public resetDates(): void {
    this._start = new Date(this._event.initialDate);
    this._end = new Date(this._event.endDate);
  }

  public setTime(time: number): void {
    const diff = this.endDate.getTime() - this.initialDate.getTime();

    this.initialDate.setTime(time);
    this.initialDate.setHours(0, 0, 0, 0);

    this.endDate.setTime(this.initialDate.getTime() + diff);
    this.endDate.setHours(0, 0, 0, 0);
  }

  public onClick = (trigger: MouseTrigger): void => {
    trigger.target = this;
  };

  public onContextMenu = (trigger: MouseTrigger): void => {
    trigger.target = this;
  };

  public onMouseMove(trigger: MouseTrigger) {
    trigger.target = this;
    trigger.dragAnchor = this.isInDragZone(trigger.point);
  }

  public onDragStart(trigger: MouseTrigger) {
    this.dragging = true;
    trigger.target = this;

    const resizeArea = layout.event.resizeInset + layout.event.resizeZone;

    if (trigger.point.x < this.x + resizeArea) {
      trigger.dragAnchor = DragAnchor.Start;

      return;
    }

    if (trigger.point.x > this.end - resizeArea) {
      trigger.dragAnchor = DragAnchor.End;

      return;
    }

    trigger.dragAnchor = DragAnchor.Grab;
  }

  public onDragMove(trigger: MouseTrigger) {
    const x = trigger.point.x;

    trigger.target = this;

    const parent = this._parent;

    if (!parent) {
      return;
    }

    const pxDay = 1 / Math.max(parent.daysPerPx, 1);

    // test end firsts to always update extend the event into the future
    if (trigger.dragAnchor === DragAnchor.End) {
      const diff = x - this.end;

      if (this.width + diff < pxDay) {
        return;
      }

      this.setSize(this.width + diff, this.height);
      parent.updateDates(this);
    }

    if (trigger.dragAnchor === DragAnchor.Start) {
      const diff = x - this.x;

      if (this.width - diff < pxDay) {
        return;
      }

      this.setSize(this.width - diff, this.height);
      this.setLocation(x, this.y);
      parent.updateDates(this);
    }
  }

  public onDrop(_: MouseTrigger) {
    this.dragging = false;
    this.selected = false;
  }
}
