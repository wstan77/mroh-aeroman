import { LaneView } from '../lane/lane-view';
import { layout } from '../layout';
import { View } from '../view/view';

import type { FlatHangar } from 'types/render';
import type { ITriggerable, MouseTrigger } from 'types/trigger';

export class HangarView extends View implements ITriggerable {
  private readonly hangar: FlatHangar;
  private readonly _lines: LaneView[] = [];

  constructor(h: FlatHangar) {
    super({ start: 0, top: 0, end: 100, bottom: layout.event.minHeight });
    this.hangar = h;

    for (const line of h.lines) {
      const lane = new LaneView(line);

      this._lines.push(lane);
      lane.setRestrictions(h.blockRestrictions);
    }
  }

  get id(): string {
    return this.hangar.id;
  }

  get code(): string {
    return this.hangar.code;
  }

  get name(): string {
    return this.hangar.name;
  }

  get lines(): Readonly<LaneView[]> {
    return this._lines;
  }

  get height(): number {
    if (this._lines.length === 0) {
      return layout.event.minHeight;
    }

    return this._lines.reduce((acc, lane) => acc + lane.height, 0);
  }

  public get children(): Iterable<LaneView> {
    return this.frontToBack();
  }

  private *frontToBack(): Iterable<LaneView> {
    // reversed order needs it since lower lanes are render on top of higher ones
    // this makes sure to pick first the lower lanes on mouse events
    for (let i = this._lines.length - 1; i >= 0; i--) {
      yield this._lines[i];
    }
  }

  public resize(w: number): void {
    let currentHeight = 0;

    for (const lane of this._lines) {
      lane.setLocation(this.x + layout.headerWidth, this.y + currentHeight);
      lane.setSize(w - layout.headerWidth, 0);
      currentHeight += lane.height;
    }

    this.setSize(w, currentHeight);
  }

  // ITriggerable

  public onClick = (trigger: MouseTrigger): void => {
    for (const lane of this._lines) {
      if (lane.contains(trigger.point)) {
        trigger.target = lane;
        lane.onClick(trigger);

        return;
      }
    }

    trigger.target = this;
  };

  public override onContextMenu = (trigger: MouseTrigger): void => {
    for (const lane of this._lines) {
      if (lane.contains(trigger.point)) {
        trigger.target = lane;
        lane.onContextMenu(trigger);

        return;
      }
    }

    trigger.target = this;
  };

  public override onMouseMove(trigger: MouseTrigger) {
    const header = layout.hangar.header;

    if (trigger.point.x < header.width) {
      trigger.target = this;

      return;
    }

    if (trigger.point.x >= header.width && trigger.point.x < layout.headerWidth) {
      for (const lane of this._lines) {
        if (trigger.point.y >= lane.y && trigger.point.y <= lane.bottom) {
          trigger.target = lane;

          return;
        }
      }
    }

    for (let index = this._lines.length - 1; index >= 0; index--) {
      const lane = this._lines[index];

      if (lane.contains(trigger.point)) {
        trigger.target = lane;
        lane.onMouseMove(trigger);

        return;
      }
    }
  }

  public onDragStart(trigger: MouseTrigger) {
    for (const lane of this._lines) {
      if (lane.contains(trigger.point)) {
        lane.onDragStart(trigger);

        return;
      }
    }

    trigger.target = this;
  }

  public onDragMove(trigger: MouseTrigger) {
    for (const lane of this._lines) {
      if (lane.contains(trigger.point)) {
        trigger.target = lane;
        lane.onDragMove(trigger);

        return;
      }
    }

    trigger.target = this;
  }

  public onDrop(_: MouseTrigger) {}
}
