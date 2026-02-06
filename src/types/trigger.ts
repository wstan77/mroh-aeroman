import type { View } from '../render/view/view';
import type { DragAnchor, Point } from './render';

export const enum TriggerType {
  click = 'click',
  contextMenu = 'contextMenu',
  move = 'move',
  drag = 'drag',
  dragMove = 'dragMove',
  drop = 'drop',
}

export type BaserTrigger = {
  target: View;
};

export type MouseTrigger = BaserTrigger & {
  type: TriggerType;
  point: Point;
  dragAnchor: DragAnchor;
  nativeEvent?: MouseEvent;
};

export type MouseTriggerHandler = (trigger: MouseTrigger) => void;

export interface ITriggerable {
  onClick: MouseTriggerHandler;
  onDragStart: MouseTriggerHandler;
  onDragMove: MouseTriggerHandler;
  onDrop: MouseTriggerHandler;
  onContextMenu: MouseTriggerHandler;
  onMouseMove: MouseTriggerHandler;
}
