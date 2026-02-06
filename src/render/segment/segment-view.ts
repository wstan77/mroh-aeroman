import { TIME } from '../../constants/default';
import { extractFlags, layout } from '../layout';
import { parseYMDate } from '../util/util';
import { View } from '../view/view';

import type { Event, EventSegment, FlagImage } from 'types';
import type { ItemView } from 'types/render';

const emptyList: View[] = [];

export class SegmentView extends View {
  private _segment: EventSegment;
  private _event: Event;
  private _dimmed = false;
  private _flags: FlagImage[] = [];

  constructor(event: Event, segment: EventSegment) {
    super({ start: 0, top: 0, end: 100, bottom: layout.event.minHeight });
    // convert string to Date
    segment.dateIn = parseYMDate(segment.dateIn.toString());
    this._segment = segment;
    this._event = event;
    this._flags = extractFlags(event);
  }

  public get children(): Readonly<View[]> {
    return emptyList;
  }

  public get segment(): Readonly<EventSegment> {
    return this._segment;
  }

  public get initialDate(): Date {
    return this._segment.dateIn;
  }

  public get dragging(): boolean {
    return false;
  }

  public get selected(): boolean {
    return false;
  }

  public get dimmed(): boolean {
    return this._dimmed;
  }

  public get tat(): number {
    const start = this.initialDate.getTime();
    const end = this.endDate.getTime();
    const diffTime = Math.abs(end - start);

    return Math.ceil(diffTime / TIME.ONE_DAY);
  }

  public get endDate(): Date {
    const dateOut = new Date(this.initialDate);

    dateOut.setDate(dateOut.getDate() + this._segment.tat);

    return dateOut;
  }

  public get laneHeight(): number {
    return 1;
  }

  public get id(): string {
    return this._segment.id;
  }

  public get isPinned(): boolean {
    return this._event.isPinned;
  }

  public get fleetType(): string {
    return this._event.fleetType;
  }

  public get event(): Event {
    return this._event;
  }

  public set event(evt: Event) {
    evt.initialDate = new Date(evt.initialDate);
    evt.endDate = new Date(evt.endDate);
    this._event = evt;
  }

  public set dimmed(value: boolean) {
    this._dimmed = value;
  }

  public get flagsCount(): number {
    const { commercial, financial, operational, other } = this._event.flags;

    return financial.length + operational.length + commercial.length + other.length;
  }

  public get flags(): FlagImage[] {
    return this._flags;
  }

  public overlaps(view: ItemView): boolean {
    const start = view.initialDate;
    const end = view.endDate;

    return this.initialDate <= end && this.endDate >= start;
  }
}
