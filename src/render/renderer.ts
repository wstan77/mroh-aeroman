import { DragAnchor } from 'types/render';

import { TriggerType } from '../types/trigger';

import { CalendarView } from './calendar/calendar-view';
import { drawCalendar } from './draw/calendar-draw';

import type { MouseTrigger } from '../types/trigger';
import type { View } from './view/view';
import type { DebugOptions, IEvenEmitter, IEventListener, IRenderer, Point, RenderCtx, ResizeHandler } from 'types/render';

function nothing() {
  // Do nothing
}

const enum DragState {
  IDLE,
  POTENTIAL_DRAG,
  DRAGGING,
}

export class Renderer implements IEvenEmitter, IRenderer {
  private readonly _canvas: HTMLCanvasElement;
  private readonly _ctx: RenderCtx;
  private readonly _calendar: CalendarView;
  private _opts: DebugOptions | null = null;
  private _last: Point = { x: 0, y: 0 };

  // render properties
  private frameId: number | null = null;
  private pipeRender = () => this.render();

  // Drag detection properties
  private _dragOrigin: Point | null = null;
  private _dragState: DragState = DragState.IDLE;
  private _dragThreshold = 4;
  private _isClickDown = false;

  private observer: ResizeObserver;
  private _onResize: ResizeHandler = nothing;

  constructor() {
    this._canvas = document.createElement('canvas');
    this._canvas.width = 800;
    this._canvas.height = 600;
    this.observer = new ResizeObserver(nothing);
    this._calendar = new CalendarView(this);
    this._ctx = this._canvas.getContext('2d') as RenderCtx;
    setInterval(() => this.render(), 1_500);
    this.setUpEvents();
  }

  public get ctx(): RenderCtx {
    return this._ctx;
  }

  public get model(): IEventListener {
    return this._calendar;
  }

  public get calendar(): CalendarView {
    return this._calendar;
  }

  public onResize(cb: ResizeHandler) {
    this._onResize = cb;
  }

  private setUpEvents(): void {
    const canvas = this._canvas;

    // Prevent default drag behavior
    canvas.ondragstart = (evt) => evt.preventDefault();
    canvas.onmousedown = (evt) => this.handleMouseDown(evt);
    canvas.onmousemove = (evt) => this.handleMouseMove(evt);
    canvas.onmouseup = (evt) => this.handleMouseUp(evt);
    canvas.onmouseleave = (evt) => this.handleMouseLeave(evt);
    canvas.oncontextmenu = (evt) => this.handleContextMenu(evt);
  }

  private setPosition(event: MouseEvent): Point {
    const x = event.offsetX;
    const y = event.offsetY;

    this._last.x = x;
    this._last.y = y;

    return this._last;
  }

  private setClickDown(event: MouseEvent): boolean {
    return event.buttons === 1 && event.button === 0;
  }

  private handleMouseDown(event: MouseEvent): void {
    // only allow left click to drag
    if (event.button > 0) {
      return;
    }

    event.preventDefault();
    this.setClickDown(event);
    this._dragOrigin = { ...this.setPosition(event) };
    this._dragState = DragState.POTENTIAL_DRAG;
  }

  private updateCursorStyle(trigger: MouseTrigger): void {
    switch (trigger.dragAnchor) {
      case DragAnchor.None: {
        this._canvas.style.cursor = 'default';
        break;
      }

      case DragAnchor.Start: {
        this._canvas.style.cursor = 'w-resize';
        break;
      }

      case DragAnchor.End: {
        this._canvas.style.cursor = 'w-resize';
        break;
      }

      case DragAnchor.Grab: {
        this._canvas.style.cursor = 'grab';
        break;
      }

      default: {
        break;
      }
    }
  }

  private handleMouseMove(event: MouseEvent): void {
    const position = this.setPosition(event);

    this.setClickDown(event);

    if (this._dragState === DragState.IDLE) {
      const trigger: MouseTrigger = {
        target: this._calendar,
        type: TriggerType.move,
        point: position,
        dragAnchor: DragAnchor.None,
      };

      this.calendar.onMouseMove(trigger);
      this.updateCursorStyle(trigger);

      return;
    }

    if (this._dragState === DragState.DRAGGING) {
      this._calendar.onDragMove({
        point: position,
        target: this._calendar,
        type: TriggerType.dragMove,
        dragAnchor: DragAnchor.None,
      });

      if (event.buttons === 3) {
        this.cancelDrag();
      }

      // queue event card movement
      this.queueRender('dragMove');

      return;
    }

    this.checkDragThreshold();
  }

  private handleMouseUp(event: MouseEvent): void {
    // todo: implement drag cancel by press esc, right click
    const position = this.setPosition(event);

    this.setClickDown(event);

    if (event.button === 2 && this._dragState === DragState.DRAGGING) {
      this.cancelDrag();

      return;
    }

    const isClickUp = !this._isClickDown;

    if (this._dragState === DragState.DRAGGING && isClickUp) {
      this._calendar.onDrop({
        point: position,
        target: this._calendar,
        type: TriggerType.drop,
        dragAnchor: DragAnchor.None,
      });
    }

    if (this._dragState === DragState.POTENTIAL_DRAG && isClickUp) {
      // It was just a click
      this._calendar.onClick({
        point: position,
        target: this._calendar,
        type: TriggerType.click,
        nativeEvent: event,
        dragAnchor: DragAnchor.None,
      });
    }

    // Reset drag state
    this._dragState = DragState.IDLE;
    this._dragOrigin = null;
    this._canvas.style.cursor = 'default';

    this.queueRender('dragEnd');
  }

  private cancelDrag(): void {
    this._calendar.returnDraggable();
    this._dragState = DragState.IDLE;
    this._dragOrigin = null;
    this._canvas.style.cursor = 'default';
  }

  private handleMouseLeave(_: MouseEvent): void {
    if (this._dragState === DragState.DRAGGING) {
      this.cancelDrag();
    }

    this.calendar.onMouseLeave();
  }

  private handleContextMenu(event: MouseEvent): void {
    event.preventDefault();

    if (this._dragState !== DragState.IDLE) {
      return;
    }

    this._calendar.onContextMenu({
      point: this.setPosition(event),
      target: this._calendar,
      type: TriggerType.contextMenu,
      nativeEvent: event,
      dragAnchor: DragAnchor.None,
    });
  }

  private checkDragThreshold(): void {
    if (!this._dragOrigin) {
      return;
    }

    const dx = this._last.x - this._dragOrigin.x;
    const dy = this._last.y - this._dragOrigin.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > this._dragThreshold) {
      // Threshold exceeded - start dragging
      this._dragState = DragState.DRAGGING;

      const trigger: MouseTrigger = {
        type: TriggerType.drag,
        target: this._calendar,
        point: this._dragOrigin,
        dragAnchor: DragAnchor.None,
      };

      this._calendar.onDragStart(trigger);
      this.updateCursorStyle(trigger);

      this.queueRender('drag');
    }
  }

  public attach(parent: HTMLElement) {
    const oldParent = this._canvas.parentElement;

    if (oldParent) {
      oldParent.removeChild(this._canvas);
    }

    parent.appendChild(this._canvas);
    this.observer.disconnect();

    this.observer = new ResizeObserver((entries) => {
      const entry = entries[0];

      this._calendar.resize(entry.contentRect.width);
    });

    this.observer.observe(parent);
  }

  public queueRender(_: string): void {
    if (this.frameId) {
      cancelAnimationFrame(this.frameId);
    }

    this.frameId = requestAnimationFrame(this.pipeRender);
  }

  public resizeTo(view: View) {
    const dpr = window.devicePixelRatio || 1;

    this._canvas.width = view.width * dpr;
    this._canvas.height = view.height * dpr;
    this._canvas.style.width = `${view.width}px`;
    this._canvas.style.height = `${view.height}px`;

    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.scale(dpr, dpr);

    this._onResize({
      x: view.x,
      y: view.y,
      width: view.width,
      height: view.height,
    });

    // todo: replace render by queueRender once I figure the flickering issue
    this.render();
  }

  private render() {
    const ctx = this.ctx;

    ctx.clearRect(0, 0, this._canvas.width, this._canvas.height);
    drawCalendar(ctx, this._calendar);

    if (this._opts) {
      this.debug(ctx);
    }
  }

  public debug(ctx: RenderCtx) {
    ctx.lineWidth = 1;

    for (const h of this._calendar.hangars) {
      const b = h.bounds;

      ctx.strokeStyle = 'blue';
      ctx.strokeRect(b.start + 1, b.top + 1, b.end - 2, b.bottom - 1);

      for (const l of h.lines) {
        const lBounds = l.bounds;

        ctx.strokeStyle = 'pink';
        ctx.strokeRect(lBounds.start + 1, lBounds.top + 1, lBounds.end - 2, lBounds.bottom - 1);
      }
    }

    const { x, y } = this._last;

    this.ctx.fillStyle = 'red';
    this.ctx.beginPath();
    this.ctx.ellipse(x, y, 10, 10, 0, 0, 2 * Math.PI);
    this.ctx.fill();
    this.ctx.closePath();
  }
}
