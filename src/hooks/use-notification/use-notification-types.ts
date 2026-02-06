import type { AlertProps } from 'components';

export type NotificationPlacement = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

export type NotificationProps = AlertProps & {
  /**
   * Time in milliseconds to auto close the notification
   * - If `undefined` or `0` the notification will not auto close
   * - If is set, the notification will auto close after the specified time
   * @default undefined
   */
  autoCloseDuration?: number;
  /**
   * Time in milliseconds to transition the notification
   * @default 300
   */
  transitionDuration?: number;
  /**
   * Position of the notification
   * @default 'bottom-left'
   */
  placement?: NotificationPlacement;
  /**
   * Callback fired when the notification is closed
   */
  onClose?: () => void;
};

export type NotificationHookProps = NotificationProps & {
  open?: boolean;
};

export type NotificationCreateProps = {
  placement?: NotificationPlacement;
  initialGroup: HTMLDivElement;
};
