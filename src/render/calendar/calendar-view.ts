import cloneDeep from 'lodash.clonedeep';
import { makeTimeSpan, updateEventDates } from 'render/util/util';

import { DragAnchor } from 'types/render';

import { TIME } from '../../constants/default';
import { EventView } from '../event-view';
import { LaneView } from '../lane/lane-view';
import { layout } from '../layout';
import { patchElements, patchItem } from '../patch';
import { RestrictionView } from '../restriction/restriction-view';
import { View } from '../view/view';

import type { HangarView } from '../hangar/hangar-view';
import type { Event } from 'types';
import type {
  Action,
  ActionHandler,
  CalendarClickHandler,
  CalendarEventDropHandler,
  CalendarEventResizeHandler,
  CalendarEventSelectionHandler,
  CalendarHoverHandler,
  CalendarMenuHandler,
  ClosureHitAction,
  DragMainEvent,
  DragTriggerEvent,
  IEventListener,
  IRenderer,
  LaneDropAction,
  LaneWithIndex,
  LineClickHandler,
  LineContextMenu,
  MenuHandler,
  PasteAction,
  Point,
  Rect,
  SelectionAction,
  TimeSpan,
} from 'types/render';
import type { ITriggerable, MouseTrigger } from 'types/trigger';

function nothing() {
  // Do nothing
}

const hoverTime = 150;

export class CalendarView extends View implements IEventListener, ITriggerable {
  private _selected: DragTriggerEvent[] = [];
  private _dragging: DragMainEvent | null = null;
  private _hangars: HangarView[] = [];
  private _lanes: LaneView[] = [];
  private _span: TimeSpan;
  private _closure: Date | null = null;
  private _lastEntered: View | null;
  private _timerId = 0;

  constructor(private readonly _r: IRenderer) {
    const today = new Date();

    super({ start: 0, top: 0, end: 100, bottom: 100 });
    this._span = makeTimeSpan(today, 12);
    this._lastEntered = null;
  }

  // Event Listener related events
  private _onEventClick: CalendarClickHandler<EventView> = nothing;
  private _onEventMenu: CalendarMenuHandler<EventView> = nothing;
  private _onLaneClick: LineClickHandler = nothing;
  private _onLaneMenu: LineContextMenu = nothing;
  private _onEventDrop: CalendarEventDropHandler = Promise.resolve;
  private _onSelectionChange: CalendarEventSelectionHandler = nothing;
  private _onHoverStart: CalendarHoverHandler<View> = nothing;
  private _onHoverEnd: CalendarHoverHandler<View> = nothing;
  private _onResized: CalendarEventResizeHandler = Promise.resolve;
  private _onRestrictionMenu: MenuHandler<RestrictionView> = nothing;
  private _onDrag: Action = nothing;
  private _onLaneDrop: ActionHandler<LaneDropAction> = nothing;
  private _onClosureHit: ActionHandler<ClosureHitAction> = nothing;

  public get onEventClick(): CalendarClickHandler<EventView> {
    return this._onEventClick;
  }

  public set onEventClick(cb: CalendarClickHandler<EventView>) {
    this._onEventClick = cb;
  }

  public get onEventMenu(): CalendarMenuHandler<EventView> {
    return this._onEventMenu;
  }

  public set onEventMenu(cb: CalendarMenuHandler<EventView>) {
    this._onEventMenu = cb;
  }

  public get onLaneClick(): LineClickHandler {
    return this._onLaneClick;
  }

  public set onLaneClick(cb: LineClickHandler) {
    this._onLaneClick = cb;
  }

  public get onLaneMenu(): LineContextMenu {
    return this._onLaneMenu;
  }

  public set onLaneMenu(cb: LineContextMenu) {
    this._onLaneMenu = cb;
  }

  public get onEventDrop(): CalendarEventDropHandler {
    return this._onEventDrop;
  }

  public set onEventDrop(cb: CalendarEventDropHandler) {
    this._onEventDrop = cb;
  }

  public get onSelectionChange(): CalendarEventSelectionHandler {
    return this._onSelectionChange;
  }

  public set onSelectionChange(cb: CalendarEventSelectionHandler) {
    this._onSelectionChange = cb;
  }

  public get onHoverStart() {
    return this._onHoverStart;
  }

  public set onHoverStart(cb: CalendarHoverHandler<View>) {
    this._onHoverStart = cb;
  }

  public get onHoverEnd() {
    return this._onHoverEnd;
  }

  public set onHoverEnd(cb: CalendarHoverHandler<View>) {
    this._onHoverEnd = cb;
  }

  public get onEventResize(): CalendarEventResizeHandler {
    return this._onResized;
  }

  public set onEventResize(cb: CalendarEventResizeHandler) {
    this._onResized = cb;
  }

  public onRestrictionMenu(cb: MenuHandler<RestrictionView>): void {
    this._onRestrictionMenu = cb;
  }

  public onDrag(action: Action): void {
    this._onDrag = action;
  }

  public onLaneDrop(cb: ActionHandler<LaneDropAction>): void {
    this._onLaneDrop = cb;
  }

  public onClosureHit(cb: ActionHandler<ClosureHitAction>): void {
    this._onClosureHit = cb;
  }

  // end of Event Listener-related events

  private get _totalDays(): number {
    return this._span.reduce((acc, m) => acc + m.days, 0);
  }

  private get _calendarStart(): Date {
    const first = this._span[0];

    const d = new Date(first.year, first.month, 1);

    d.setHours(0, 0, 0, 0);

    return d;
  }

  public get lastEntered(): View | null {
    return this._lastEntered;
  }

  public get closure(): Date | null {
    return this._closure;
  }

  public set closure(date: Date | null) {
    this._closure = date;
    this._r.queueRender('closure set');
  }

  public get hangars(): Readonly<HangarView[]> {
    return this._hangars;
  }

  public get lanes(): Readonly<LaneView[]> {
    return this._lanes;
  }

  public get selected(): Readonly<DragTriggerEvent[]> {
    return this._selected;
  }

  public get span(): TimeSpan {
    return this._span;
  }

  public set span(span: TimeSpan) {
    this._span = span;
    this.updateSpans();
    this._r.queueRender('calendar set span');
  }

  public get children(): Readonly<HangarView[]> {
    return this._hangars;
  }

  public get closureRect(): Rect {
    if (!this._closure) {
      return { x: 0, y: 0, width: 0, height: 0 };
    }

    const closure = this._closure;
    const origin = this.span[0];
    const startDate = new Date(origin.year, origin.month, 1);

    if (closure < startDate) {
      return { x: 0, y: 0, width: 0, height: 0 };
    }

    const diff = this._closure.getTime() - startDate.getTime();
    const daySpan = Math.floor(diff / TIME.ONE_DAY);
    const pxDay = (this.width - layout.headerWidth) / this._totalDays;
    const width = pxDay * daySpan;

    return { x: layout.headerWidth, y: 0, width, height: this.height };
  }

  public setSelection(trigger: EventView): void {
    const index = this._selected.findIndex((t) => t.item === trigger);
    let prevented = false;

    const selection: SelectionAction = {
      action: 'selecting',
      item: trigger,
      selected: this._selected,
      preventDefault: () => (prevented = true),
    };

    if (index >= 0) {
      selection.action = 'deselecting';
      this._onSelectionChange(selection);

      if (prevented) {
        return;
      }

      const [removed] = this._selected.splice(index, 1);

      removed.item.selected = false;
      this._r.queueRender('calendar set selection');

      return;
    }

    for (let i = 0; i < this.lanes.length; i++) {
      const lane = this.lanes[i];

      if (lane.contains(trigger)) {
        selection.action = 'selecting';
        this._onSelectionChange(selection);

        if (prevented) {
          return;
        }

        trigger.selected = true;

        this._selected.push({
          source: { lane, index: i },
          item: trigger,
          target: null,
          anchor: DragAnchor.None,
        });

        break;
      }
    }

    this._r.queueRender('calendar set selection');
  }

  public resize(w: number): void {
    let height = 0;

    for (const hangar of this._hangars) {
      hangar.setLocation(this.x, height);
      hangar.resize(w);
      height += hangar.height;
    }

    for (let i = 0; i < this._lanes.length; i++) {
      this._lanes[i].scaleEvents(i, this._lanes);
    }

    this.setSize(w, height);
    this._r.resizeTo(this);
  }

  public updateDates(event: EventView): void {
    const origin = this.span[0];
    const date = new Date(origin.year, origin.month, 1);

    date.setHours(0, 0, 0, 0);
    updateEventDates(event, this.daysPerPx, date, layout.headerWidth);
  }

  private updateSpans() {
    for (const hangar of this._hangars) {
      for (const lane of hangar.lines) {
        lane.span = this._span;
      }
    }
  }

  private unselectAll() {
    while (this._selected.length > 0) {
      const trigger = this._selected.pop();

      if (trigger) {
        trigger.item.selected = false;
        trigger.item.dragging = false;
      }
    }

    this._dragging = null;

    this._r.queueRender('calendar unselect all');
  }

  private setTimes(event: Event, time: number): void {
    const diff = event.endDate.getTime() - event.initialDate.getTime();

    event.initialDate.setTime(time);
    event.initialDate.setHours(0, 0, 0, 0);

    event.endDate.setTime(time + diff);
    event.endDate.setHours(0, 0, 0, 0);
  }

  /**
   * Calculates the line offset for each selected item based on the pivot LaneView.
   * Finds the top-most selected item and computes how many lines all others should move up / down.
   */
  // eslint-disable-next-line sonarjs/no-invariant-returns
  public pivotPasteTargets(pivot: Point): PasteAction {
    const action: PasteAction = {
      action: 'pasting',
      elements: [],
    };

    if (this._selected.length === 0) {
      return action;
    }

    const pivotIndex = this.lanes.findIndex((l) => l.contains(pivot));

    if (pivotIndex < 0) {
      console.error('Pivot lane not found in calendar view');

      return action;
    }

    const elements = action.elements;

    // Find the top-left-most selected item (lowest y value)
    const topMost = this._selected.reduce((min, curr) => {
      if (curr.item.y < min.item.y) {
        return curr;
      } else if (curr.item.y === min.item.y && curr.item.x < min.item.x) {
        return curr;
      } else {
        return min;
      }
    });

    // Calculate the line offset between pivot and topMost
    const laneOffset = pivotIndex - topMost.source.index;
    const first = this.span[0];
    const origin = new Date(first.year, first.month, 1);
    const daysPerPx = this.daysPerPx;

    for (const selected of this._selected) {
      const destination = this.findLaneByIndex(laneOffset + selected.source.index);
      const eventClone = cloneDeep(selected.item.event);
      const xLocation = pivot.x + selected.item.x - topMost.item.x;
      const outOfBounds = xLocation < layout.headerWidth || xLocation > this.width - selected.item.width;

      if (!destination || outOfBounds) {
        elements.push({
          event: eventClone,
          newLane: null,
        });

        continue;
      }

      const daysOffset = Math.ceil((xLocation - layout.headerWidth - this.x) * daysPerPx);
      const time = origin.getTime() + daysOffset * TIME.ONE_DAY;

      this.setTimes(eventClone, time);

      elements.push({ event: eventClone, newLane: destination });
    }

    return action;
  }

  public mergeHangar(hangars: HangarView[]): void {
    clearTimeout(this._timerId);
    this._lastEntered = null;
    this._selected = patchElements(this._selected, hangars);

    // during user event resized we avoid updating the _dragging item twice
    if (this._dragging && this.selected.length === 0) {
      patchItem(this._dragging, hangars);
    }

    this._hangars = hangars;
    this._lanes = this._hangars.flatMap((h) => h.lines);

    this.updateSpans();
    this.resize(this.width);
  }

  private routeClick(view: View, selecting: boolean, point: Point): void {
    if (selecting && view instanceof EventView) {
      this.setSelection(view);

      return;
    }

    this.unselectAll();

    if (view instanceof EventView) {
      this.onEventClick(view, this);
    } else if (view instanceof LaneView) {
      const date = view.dateFromClickX(point.x);

      this.onLaneClick(view, date);
    }
  }

  private routeMenu(trigger: MouseTrigger): void {
    const target = trigger.target;
    const point = trigger.point;

    if (target instanceof EventView) {
      this.onEventMenu(target, this);
    } else if (target instanceof LaneView) {
      this.onLaneMenu(target, point);
    } else if (target instanceof RestrictionView) {
      this._onRestrictionMenu({ point, target, calendar: this });
    }
  }

  // Event Receiver-related methods

  public onClick(trigger: MouseTrigger) {
    const native = trigger.nativeEvent;
    const isSelecting = native?.ctrlKey || native?.metaKey;
    const closure = this.closureRect;

    for (const hangar of this._hangars) {
      if (hangar.contains(trigger.point)) {
        hangar.onClick(trigger);

        const target = trigger.target;

        if (target instanceof LaneView && this.insideClosure(trigger.point, closure)) {
          this._onClosureHit({
            action: 'closureHit',
            date: this.closure as Date,
            target,
          });

          return;
        }

        if (!(target instanceof LaneView) && trigger.target.overlapsRegion(closure)) {
          this._onClosureHit({
            action: 'closureHit',
            date: this.closure as Date,
            target: trigger.target,
          });

          return;
        }

        this.routeClick(target, isSelecting || false, trigger.point);

        return;
      }
    }
  }

  public onContextMenu(trigger: MouseTrigger) {
    super.onContextMenu(trigger);

    if (this.insideClosure(trigger.point, this.closureRect)) {
      // change overlapsRegion to insideClosure because the copy can not happen inside the closure
      return;
    }

    this.routeMenu(trigger);
  }

  public override onMouseMove(trigger: MouseTrigger) {
    if (this._lastEntered?.contains(trigger.point) && this._lastEntered !== this) {
      trigger.target = this._lastEntered;
      this._lastEntered.onMouseMove(trigger);
    } else {
      // be careful calling this method, along the super implementation can cause call stack overflow
      super.onMouseMove(trigger);
    }

    if (this._lastEntered === trigger.target) {
      return;
    }

    const newTarget = trigger.target;

    if (newTarget === this) {
      this._lastEntered = null;
    }

    clearTimeout(this._timerId);
    this._onHoverEnd(this._lastEntered || this, trigger.point);
    this._lastEntered = trigger.target;

    const timer = setTimeout(() => this._onHoverStart(newTarget, trigger.point), hoverTime);

    // this is a number, but vite config includes Node global types
    this._timerId = Number(timer);
  }

  public onMouseLeave() {
    this._lastEntered = null;
    clearTimeout(this._timerId);
    this._onHoverEnd(this, { x: 0, y: 0 });
  }

  private insideClosure(p: Point, rect: Rect): boolean {
    return p.x >= rect.x && p.x <= rect.x + rect.width;
  }

  public onDragStart(trigger: MouseTrigger) {
    clearTimeout(this._timerId);
    this._onDrag();

    let index = 0;
    const closure = this.closureRect;

    for (const hangar of this._hangars) {
      for (const lane of hangar.lines) {
        if (lane.contains(trigger.point)) {
          lane.onDragStart(trigger);

          const target = trigger.target;

          if (target instanceof LaneView && this.insideClosure(trigger.point, closure)) {
            trigger.dragAnchor = DragAnchor.None;
            target.onDrop(trigger);

            return;
          }

          if (!(target instanceof LaneView) && target.overlapsRegion(closure)) {
            trigger.dragAnchor = DragAnchor.None;

            if (target instanceof EventView || target instanceof LaneView) {
              target.onDrop(trigger);
            }

            return;
          }

          if (!(target instanceof EventView)) {
            // dragging something that is not an event
            this.unselectAll();

            return;
          }

          const xOffset = trigger.point.x - target.x;
          const yOffset = trigger.point.y - target.y;

          // check if resizing the event
          if (trigger.dragAnchor === DragAnchor.Start || trigger.dragAnchor === DragAnchor.End) {
            this.unselectAll();

            this._dragging = {
              source: { lane, index },
              item: target,
              target: null,
              anchor: trigger.dragAnchor,
              offset: { width: xOffset, height: yOffset },
            };

            return;
          }

          const targetIndex = this._selected.findIndex((t) => t.item === target);

          target.setSize(target.width, layout.event.minHeight);

          if (targetIndex < 0) {
            // dragging an unselected item, unselect all others
            this.unselectAll();

            this._dragging = {
              source: { lane, index },
              item: target,
              target: null,
              anchor: trigger.dragAnchor,
              offset: { width: xOffset, height: yOffset },
            };

            // do not call onSelectionChange callback
            this._selected.push(this._dragging);
          } else {
            const dragged = this._selected[targetIndex];

            this._dragging = {
              ...dragged,
              offset: { width: xOffset, height: yOffset },
            };

            this._dragging.anchor = trigger.dragAnchor;
          }

          for (const selected of this._selected) {
            const oldParent = selected.item.parent;

            if (oldParent instanceof LaneView) {
              oldParent.detach(selected.item);
            }

            selected.item.parent = this;
            selected.item.selected = false;
            selected.item.dragging = true;
          }

          this.resize(this.width);

          return;
        }

        index++;
      }
    }

    this.unselectAll();
  }

  public get daySpan(): number {
    return this._span.reduce((count, mont) => count + mont.days, 0);
  }

  public get daysPerPx(): number {
    const days = this._span.reduce((count, mont) => count + mont.days, 0);

    return days / (this.width - layout.headerWidth);
  }

  public returnDraggable(): void {
    // todo: return elements to the lines but keeps updating to the event original date not the last dragged date

    while (this._selected.length > 0) {
      const trigger = this._selected.pop();

      if (!trigger) {
        continue;
      }

      const sourceLane = trigger.source;

      trigger.item.selected = false;
      trigger.item.dragging = false;
      trigger.item.resetDates();
      trigger.target = null;
      sourceLane.lane.attach(trigger.item);
    }

    for (const lane of this._lanes) {
      lane.dragCancel();
    }

    // clears the dragging state when resizing the event
    if (this._dragging) {
      this._dragging.item.selected = false;
      this._dragging.item.dragging = false;
      this._dragging.item.resetDates();
    }

    this._dragging = null;
    this.resize(this.width);
  }

  public findLaneHangarIndex(lane: LaneView): [HangarView, number] {
    for (const hangar of this._hangars) {
      const index = hangar.lines.indexOf(lane);

      if (index >= 0) {
        return [hangar, index];
      }
    }

    throw new Error('Cannot find hangar by lane');
  }

  private findTargetLane(item: EventView): LaneWithIndex | null {
    for (let index = 0; index < this._lanes.length; index++) {
      const lane = this._lanes[index];

      if (lane.contains(item)) {
        return { lane, index };
      }
    }

    return null;
  }

  private findLaneByIndex(index: number): LaneView | null {
    if (index < 0) {
      return null;
    }

    let counter = 0;

    for (const hangar of this._hangars) {
      for (const lane of hangar.lines) {
        if (index === counter) {
          return lane;
        }

        counter++;
      }
    }

    return null;
  }

  private isOutOfBounds(trigger: View): boolean {
    const beforeStart = trigger.x < layout.headerWidth;
    const beforeTop = trigger.y < this.y;
    const afterEnd = trigger.x > this.width - trigger.width;
    const afterBottom = trigger.bottom > this.bottom + layout.event.minHeight / 2;

    return beforeStart || afterEnd || afterBottom || beforeTop;
  }

  private updateDraggables(trigger: MouseTrigger, target: DragMainEvent): void {
    const sourceLane = target.source;
    const targetItem = target.item;
    const offset = target.offset;
    const xOffset = trigger.point.x - targetItem.x - offset.width;

    // update card position
    const xLoc = trigger.point.x - offset.width;
    const yLoc = trigger.point.y - offset.height;

    targetItem.setLocation(xLoc, yLoc);

    const targetLane = this.findTargetLane(targetItem);

    if (!targetLane) {
      // out of bounds, return to the original position
      this.returnDraggable();

      return;
    }

    const diff = targetLane.index - sourceLane.index;

    if (targetLane.lane !== target.target) {
      target.target = targetLane.lane;
    }

    const first = this.span[0];
    const origin = new Date(first.year, first.month, 1);

    origin.setHours(0, 0, 0, 0);

    const daysPerPx = this.daysPerPx;

    const daysOffset = Math.ceil((targetItem.x - layout.headerWidth - this.x) * daysPerPx);
    const yOffset = targetItem.y + offset.height - targetLane.lane.y;
    const yOffsetPercent = yOffset / targetLane.lane.height;
    const time = origin.getTime() + daysOffset * TIME.ONE_DAY;

    targetItem.setTime(time);

    // todo: improve this so items hard stuck if any bound are reach sideways
    for (const selected of this._selected) {
      if (selected.item === target.item) {
        continue;
      }

      const source = selected.source;
      const destination = this.findLaneByIndex(diff + source.index);

      selected.target = destination;

      if (!destination) {
        // hiding the elements to the bottom of the screen
        selected.item.setLocation(selected.item.x, this.bottom + 10);
        continue;
      }

      const xLocation = selected.item.x + xOffset;
      const selectedOffset = Math.ceil((xLocation - layout.headerWidth - this.x) * daysPerPx);
      const yLocation = destination.y + Math.floor(destination.height * yOffsetPercent);
      const xTime = origin.getTime() + selectedOffset * TIME.ONE_DAY;

      selected.item.setLocation(xLocation, yLocation);
      selected.item.setTime(xTime);
    }
  }

  public onDragMove(trigger: MouseTrigger) {
    if (this._dragging) {
      if (this._dragging.anchor === DragAnchor.Grab) {
        this.updateDraggables(trigger, this._dragging);
      } else {
        trigger.dragAnchor = this._dragging.anchor;
        this._dragging.item.onDragMove(trigger);
      }

      return;
    }

    for (const hangar of this._hangars) {
      for (const lane of hangar.lines) {
        if (lane.contains(trigger.point)) {
          lane.onDragMove(trigger);

          return;
        }
      }
    }
  }

  public onDrop(trigger: MouseTrigger) {
    if (!this._dragging) {
      for (const lane of this._lanes) {
        if (lane.dragVector) {
          const [p0, p1] = lane.dragVector;

          lane.onDrop(trigger);

          let dateA = lane.dateFromClickX(p0.x);
          let dateB = lane.dateFromClickX(p1.x);

          if (dateB < dateA) {
            const temp = dateA;

            dateA = dateB;
            dateB = temp;
          }

          this._onLaneDrop({
            target: lane,
            range: [dateA, dateB],
          });
        }
      }

      this.returnDraggable();

      return;
    }

    for (const selected of this._selected) {
      if (this.isOutOfBounds(selected.item)) {
        this.returnDraggable();

        return;
      }
    }

    if (this._dragging.anchor === DragAnchor.Grab) {
      this._onEventDrop(this._selected, this)
        // user accepted the paste action
        .then(() => {
          while (this._selected.length) {
            const dragged = this._selected.pop()!;
            const dest = dragged.target;

            dragged.item.onDrop(trigger);

            if (!dest) {
              dragged.source.lane.attach(dragged.item);

              continue;
            }

            dest.attach(dragged.item);
          }

          return 0;
        })
        // user rejected the paste action
        .catch(() => this.returnDraggable());
    }

    const dragging = this._dragging;

    if (dragging.anchor === DragAnchor.Start || dragging.anchor === DragAnchor.End) {
      this._onResized(this._dragging)
        .then(() => {
          dragging.item.onDrop(trigger);

          return 0;
        })
        .catch(() => {
          this.returnDraggable();
        });

      return;
    }

    this._dragging = null;
    this.resize(this.width);
  }

  public get today(): number | null {
    const now = new Date();

    const MS_PER_DAY = TIME.ONE_DAY;

    const daysFromStart = (now.getTime() - this._calendarStart.getTime()) / MS_PER_DAY;

    if (daysFromStart < 0 || daysFromStart > this._totalDays) {
      return null;
    }

    const offsetPx = daysFromStart / this.daysPerPx;

    return this.x + layout.headerWidth + offsetPx;
  }
}
