/* eslint-disable style/yield-star-spacing */
import { EventView } from '../event-view';
import { layout } from '../layout';
import { RestrictionView } from '../restriction/restriction-view';
import { makeTimeSpan, updateEventDates } from '../util/util';
import { View } from '../view/view';

import type { DynamicViewblockRestriction } from 'types';
import type { FlatViewLine, ItemView, Point, TimeSpan, Vector2 } from 'types/render';
import type { ITriggerable, MouseTrigger } from 'types/trigger';

const dayMs = 1000 * 60 * 60 * 24;

export class LaneView extends View implements ITriggerable {
  private _restrictions: RestrictionView[] = [];
  private subLevels: ItemView[][] = [];
  private _span: TimeSpan;
  private _lane: FlatViewLine;
  private _updatedElements = false;
  private _dragVector: Vector2 | null = null;

  constructor(lane: FlatViewLine) {
    super({ start: layout.headerWidth, top: 0, end: 100, bottom: layout.event.minHeight });
    this._lane = lane;
    this._span = makeTimeSpan(new Date(), 12);

    for (const event of lane.events) {
      if (event instanceof EventView) {
        event.parent = this;
      }
    }

    this.arrangeEvents();
  }

  public get id(): string {
    return this._lane.id;
  }

  public get code(): string {
    return this._lane.code;
  }

  public get name(): string {
    return this._lane.name;
  }

  public get span(): TimeSpan {
    return this._span;
  }

  public get lane(): FlatViewLine {
    return this._lane;
  }

  public set span(span: TimeSpan) {
    this._span = span;
  }

  public get dragVector(): Readonly<Vector2> | null {
    return this._dragVector;
  }

  public get levels(): Readonly<Readonly<ItemView[]>[]> {
    return this.subLevels;
  }

  public get events(): ItemView[] {
    return this._lane.events;
  }

  public get children(): Iterable<ItemView> {
    return this.iterateEvents();
  }

  public get restrictions(): Readonly<RestrictionView[]> {
    return this._restrictions;
  }

  public get daysPerPx(): number {
    return this.spanDays() / Math.max(this.width, 1);
  }

  private *iterateEvents(): IterableIterator<ItemView> {
    for (let i = this.subLevels.length - 1; i >= 0; i--) {
      yield* this.subLevels[i];
    }
  }

  public setRestrictions(restrictions: DynamicViewblockRestriction[]): void {
    this._restrictions = restrictions.filter((r) => r.lineId === this.id).map((r) => new RestrictionView(r));
  }

  public dragCancel(): void {
    this._dragVector = null;
  }

  public override setSize(w: number, h: number): void {
    if (h !== 0) {
      console.warn('LaneView height is calculated automatically, set h to 0');
    }

    this.arrangeEvents();
    this.updateSize(w);
  }

  public attach(item: EventView): void {
    if (item.parent === this) {
      return;
    }

    item.parent = this;
    this.events.push(item);
    this._updatedElements = false;
  }

  public detach(event: EventView): void {
    const index = this.events.indexOf(event);

    if (index < 0) {
      return;
    }

    this.events.splice(index, 1);
    this._updatedElements = false;
  }

  public overlapsEvent(event: EventView): boolean {
    for (const element of this.events) {
      if (element instanceof EventView && element.overlaps(event)) {
        return true;
      }
    }

    return false;
  }

  private spanDays(): number {
    return this._span.reduce((count, mont) => count + mont.days, 0);
  }

  private updateSize(w: number): void {
    const { lane, event } = layout;
    const levels = Math.max(this.subLevels.length, 1);
    const height = levels * (lane.padding.y * 2 + event.minHeight);
    const pxPerDay = w / this.spanDays();
    const start = this._span[0];
    const dateStart = new Date(start.year, start.month, 1);

    dateStart.setHours(0, 0, 0, 0);

    const startTime = dateStart.getTime();

    for (let i = 0; i < this.subLevels.length; i++) {
      const level = this.subLevels[i];

      for (const item of level) {
        // todo: request TAT to be an integer number
        const diff = item.initialDate.getTime() - startTime;
        const xOffset = (diff / dayMs) * pxPerDay + this.x;
        const yOffset = i * (lane.padding.y * 2 + event.minHeight) + this.y;

        const eventSpan = item.endDate.getTime() - item.initialDate.getTime();
        const eventDays = eventSpan / dayMs;

        item.setLocation(xOffset, yOffset);
        item.setSize(eventDays * pxPerDay, event.minHeight);
      }
    }

    for (const restriction of this._restrictions) {
      const diff = restriction.initialDate.getTime() - startTime;
      const xOffset = (diff / dayMs) * pxPerDay + this.x;
      const span = restriction.endDate.getTime() - restriction.initialDate.getTime();
      const days = span / dayMs;

      restriction.setLocation(xOffset, this.y);
      restriction.setSize(days * pxPerDay, height);
    }

    super.setSize(w, height);
  }

  private sort(): void {
    this.events.sort((a, b) => a.initialDate.getTime() - b.initialDate.getTime());
  }

  private arrange(a: ItemView, b: ItemView): [ItemView, ItemView] {
    // todo: optimize this to not create a new array every time
    const aStart = a.initialDate;
    const bStart = b.initialDate;

    // raise the earliest starting event
    if (aStart !== bStart) {
      return aStart < bStart ? [a, b] : [b, a];
    }

    // todo: when segment of the same event is present, event should be raised to the top
    // todo: replace fleetSize with event size when available
    if (a.event.fleetSize !== b.event.fleetSize) {
      return a.event.fleetSize > b.event.fleetSize ? [b, a] : [a, b];
    }

    // todo: consider last modified date rule
    const durationA = a.endDate.getTime() - a.initialDate.getTime();
    const durationB = b.endDate.getTime() - b.initialDate.getTime();

    // raise the longest event
    if (durationA !== durationB) {
      return durationA < durationB ? [b, a] : [a, b];
    }

    return [a, b];
  }

  public arrangeEvents(): void {
    // sort based of element update flags
    if (this._updatedElements) {
      return;
    }

    const events = this.events;

    this.sort();

    this.subLevels.length = 0;

    if (events.length < 1) {
      return;
    }

    // step 1. append the first event to the first level
    this.subLevels.push([events[0]]);

    for (let i = 1; i < events.length; i++) {
      let currentEvent = events[i];

      let placed = false;

      // step 2. for every event after the first go to level 0
      for (const element of this.subLevels) {
        const currentLevel = element;
        // step 3. Check if it overlaps with the previous event at level 0
        const lastEvtIndex = currentLevel.length - 1;
        const lastEvt = currentLevel[lastEvtIndex];

        // step 4. If no overlap or no element
        if (!lastEvt || !lastEvt.overlaps(currentEvent)) {
          // step 4.1 Insert the element at the current level
          currentLevel.push(currentEvent);
          // step 4.2 Go to the next element
          placed = true;
          break;
        }

        // 5. Arrange the elements to decide which one owns the spot
        // todo can change place if no collision with the previous event
        const [first, second] = this.arrange(lastEvt, currentEvent);

        /* 5.1 the winner now own the spot, and the loser has to find a new spot
         * this ensures event with same start time, but higher priority bubbles up, according to the rules.
         */
        currentLevel[lastEvtIndex] = first;
        currentEvent = second;
        // 6. Go to the next level and try again
      }

      if (placed) {
        continue;
      }

      // 7. No level is allowed to fit the event, create a new level
      this.subLevels.push([currentEvent]);
    }

    this._updatedElements = true;
    this.updateSize(this.width);
  }

  public dateFromClickX(x: number): Date {
    const daysPerPixel = this.daysPerPx;
    const start = this._span[0];
    const dateStart = new Date(start.year, start.month, 1);
    const startTime = dateStart.getTime();

    const xClamped = Math.min(this.x + this.width, Math.max(this.x, x));

    dateStart.setTime(startTime + (xClamped - this.x) * daysPerPixel * dayMs);
    dateStart.setHours(0, 0, 0, 0);

    return dateStart;
  }

  public updateDates(event: EventView): void {
    const origin = this.span[0];
    const date = new Date(origin.year, origin.month, 1);

    date.setHours(0, 0, 0, 0);
    updateEventDates(event, this.daysPerPx, date, layout.headerWidth);
  }

  public scaleEvents(thisIndex: number, lanes: LaneView[]): void {
    for (const item of this.events) {
      if (item.laneHeight <= 1) {
        item.setSize(item.width, layout.event.minHeight);

        continue;
      }

      const laneSpan = Math.ceil(item.laneHeight);
      const endLane = thisIndex + laneSpan;
      const lastLane = Math.min(endLane, lanes.length);

      let accumulatedHeight = 0;

      // todo: optimize? this calculation to only do the lane summation once
      for (let i = thisIndex; i < lastLane; i++) {
        accumulatedHeight += lanes[i].height;
      }

      const yOffset = item.y - this.y;

      accumulatedHeight -= yOffset;

      if (endLane - 1 < lanes.length) {
        // takes the last lane height and subtracts the remaining height for fractional sizes
        accumulatedHeight += lanes[endLane - 1].height * (item.laneHeight - laneSpan);
      }

      item.setSize(item.width, accumulatedHeight);
    }
  }

  public onClick(trigger: MouseTrigger) {
    // todo: implement binary search to find the element based of date
    // todo: run the binary search per level from deepest to shallowest
    // todo binary search insertion of elements
    // todo dispatch or update position during dev tools resize
    // todo: override itemView x,y and bounds to be actually an offset of the parent bounding box
    for (const view of this._restrictions) {
      if (view.contains(trigger.point)) {
        trigger.target = view;

        return;
      }
    }

    for (const view of this.events) {
      if (view.contains(trigger.point)) {
        if (view instanceof EventView) {
          view.onClick(trigger);
        }

        trigger.target = view;

        return;
      }
    }

    trigger.target = this;
  }

  public onContextMenu(trigger: MouseTrigger) {
    for (const view of this._restrictions) {
      if (view.contains(trigger.point)) {
        view.onContextMenu(trigger);
        trigger.target = view;

        return;
      }
    }

    for (const view of this.events) {
      if (view.contains(trigger.point)) {
        if (view instanceof EventView) {
          trigger.target = view;

          return;
        }
      }
    }

    trigger.target = this;
  }

  public override onMouseMove(trigger: MouseTrigger) {
    for (let index = this.subLevels.length - 1; index >= 0; index--) {
      const level = this.subLevels[index];

      for (const element of level) {
        if (element.contains(trigger.point)) {
          trigger.target = element;

          return;
        }
      }
    }
  }

  public onDragStart(trigger: MouseTrigger) {
    for (const element of this.events) {
      if (element instanceof EventView && element.contains(trigger.point)) {
        element.onDragStart(trigger);

        return;
      }
    }

    trigger.target = this;

    const origin: Point = { x: trigger.point.x, y: trigger.point.y };

    this._dragVector = [origin, trigger.point];
  }

  public onDragMove(trigger: MouseTrigger) {
    if (this._dragVector) {
      trigger.target = this;

      this._dragVector[1].x = trigger.point.x;
      this._dragVector[1].y = trigger.point.y;

      return;
    }

    for (const element of this.events) {
      if (element instanceof EventView && element.contains(trigger.point)) {
        element.onDragMove(trigger);
        trigger.target = element;

        return;
      }
    }

    trigger.target = this;
  }

  public onDrop(trigger: MouseTrigger): void {
    const target = trigger.target;

    this._dragVector = null;

    if (!(target instanceof EventView)) {
      return;
    }

    target.onDrop(trigger);
    this.events.push(target);
    this._updatedElements = false;
  }
}
