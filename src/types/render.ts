import type { CalendarView } from '../render/calendar/calendar-view';
import type { EventView } from '../render/event-view';
import type { LaneView } from '../render/lane/lane-view';
import type { RestrictionView } from '../render/restriction/restriction-view';
import type { SegmentView } from '../render/segment/segment-view';
import type { View } from '../render/view/view';
import type { DynamicViewLine, Hangars } from './api';
import type { Event } from 'types';

export type RenderCtx = CanvasRenderingContext2D;

export type DebugOptions = {
  displayBounds: boolean;
};

export type Point = {
  x: number;
  y: number;
};

export type Vector2 = [Point, Point];

export type Bounds = {
  start: number;
  top: number;
  end: number;
  bottom: number;
};

export type Size = {
  width: number;
  height: number;
};

export type Rect = Point & Size;

export type Month = {
  month: number; // 0-11
  shortName: string;
  year: number;
  days: number;
};

export type TimeSpan = Readonly<Readonly<Month>[]>;

export type ItemView = EventView | SegmentView;

export type FlatViewLine = Omit<DynamicViewLine, 'events'> & {
  events: ItemView[];
};

export type FlatHangar = Omit<Hangars, 'lines'> & {
  lines: FlatViewLine[];
};

export type ViewHangar = Omit<Hangars, 'lines'> & {
  lines: LaneView[];
};

export type RasterText = {
  text: string;
  words: [
    {
      width: number;
      height: number;
      content: string;
    },
  ];
};

export const enum DragAnchor {
  None = 'None',
  Grab = 'Grab',
  Start = 'Start',
  End = 'End',
}

export type ResizeHandler = (bounds: Rect) => void;

export interface IEvenEmitter {
  onResize: (cb: ResizeHandler) => void;
}

export interface IRenderer {
  resizeTo: (view: View) => void;
  queueRender: (caller: string) => void;
}

export type LaneWithIndex = {
  lane: LaneView;
  index: number;
};

export type DragTriggerEvent = {
  item: EventView;
  source: LaneWithIndex;
  target: LaneView | null;
  anchor: DragAnchor;
};

export type DragMainEvent = DragTriggerEvent & { offset: Size };

export type Action = () => void;

export type SelectionAction = {
  action: 'selecting' | 'deselecting';
  item: EventView;
  selected: Readonly<DragTriggerEvent[]>;
  preventDefault: () => void;
};

export type LaneDropAction = {
  target: LaneView;
  range: [Date, Date];
};

export type PasteAction = {
  action: 'pasting';
  elements: {
    event: Event;
    newLane: LaneView | null;
  }[];
};

export type ClosureHitAction = {
  action: 'closureHit';
  date: Date;
  target: View;
};

export type MenuAction<T extends View> = {
  target: T;
  point: Point;
  calendar: CalendarView;
};

export type CalendarClickHandler<T extends View> = (v: T, calendar: CalendarView) => void;
export type LineClickHandler = (v: LaneView, model: Date) => void;
export type LineContextMenu = (v: LaneView, model: Point) => void;
export type CalendarMenuHandler<T extends View> = (v: T, calendar: CalendarView) => void;
export type CalendarHoverHandler<T extends View> = (v: T, model: Point) => void;
export type CalendarEventResizeHandler = (evt: DragTriggerEvent) => Promise<void>;
export type CalendarEventDropHandler = (triggers: Readonly<DragTriggerEvent[]>, calendar: CalendarView) => Promise<void>;
export type CalendarEventSelectionHandler = (selection: SelectionAction) => void;
export type Setter<T> = (v: T) => void;
export type MenuHandler<T extends View> = (action: MenuAction<T>) => void;
export type ActionHandler<T> = (action: T) => void;

export interface IEventListener {
  onEventClick: CalendarClickHandler<EventView>;
  onEventMenu: CalendarMenuHandler<EventView>;
  onLaneClick: LineClickHandler;
  onLaneMenu: LineContextMenu;
  onRestrictionMenu: Setter<MenuHandler<RestrictionView>>;
  onDrag: Setter<Action>;
  onEventDrop: CalendarEventDropHandler;
  onLaneDrop: Setter<ActionHandler<LaneDropAction>>;
  onSelectionChange: CalendarEventSelectionHandler;
  onHoverStart: CalendarHoverHandler<View>;
  onHoverEnd: CalendarHoverHandler<View>;
  onClosureHit: Setter<ActionHandler<ClosureHitAction>>;
  onEventResize: CalendarEventResizeHandler;
}
