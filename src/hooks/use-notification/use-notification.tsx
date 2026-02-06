import { useCallback, useLayoutEffect, useRef, useState } from 'react';

import { createRoot } from 'react-dom/client';

import NotificationHook from './use-notification-hook';
import { createNotificationGroup } from './use-notification-utils';

import type { NotificationPlacement, NotificationProps } from './use-notification-types';

type NotificationItem = {
  id: string;
  props: NotificationProps;
};

function useNotification() {
  const [queue, setQueue] = useState<NotificationItem[]>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const groupsRef = useRef<Map<NotificationPlacement, HTMLDivElement>>(new Map());

  const getOrCreateGroup = useCallback((placement: NotificationPlacement): HTMLDivElement => {
    let group = groupsRef.current.get(placement);

    if (!group) {
      const initialGroup = document.createElement('div') as HTMLDivElement;

      group = createNotificationGroup({
        placement,
        initialGroup,
      });

      containerRef.current?.append(group);
      groupsRef.current.set(placement, group);
    }

    return group;
  }, []);

  const removeNotification = useCallback(
    (
      id: string,
      root: ReturnType<typeof createRoot>,
      notification: HTMLDivElement,
      placement: NotificationPlacement,
      onClose?: () => void,
    ) => {
      onClose?.();
      root.unmount();
      notification.remove();

      setQueue((prev) => prev.filter((n) => n.id !== id));

      const group = groupsRef.current.get(placement);

      if (group && group.childElementCount === 0) {
        group.remove();
        groupsRef.current.delete(placement);
      }

      if (containerRef.current?.childElementCount === 0) {
        containerRef.current.remove();
        containerRef.current = null;
      }
    },
    [],
  );

  useLayoutEffect(() => {
    for (const { id, props } of queue) {
      const notificationId = `notification-${id}`;
      let notification = document.getElementById(notificationId) as HTMLDivElement;

      if (!notification) {
        notification = document.createElement('div') as HTMLDivElement;
        notification.id = notificationId;

        const placement: NotificationPlacement = props.placement ?? 'top-center';
        const group = getOrCreateGroup(placement);

        group.append(notification);

        const root = createRoot(notification);

        if (!notification) {
          return;
        }

        root.render(
          <NotificationHook
            {...props}
            onClose={() => removeNotification(id, root, notification, placement, props.onClose)}
            open
          />,
        );
      }
    }
  }, [queue, getOrCreateGroup, removeNotification]);

  const notify = (props: NotificationProps) => {
    if (!containerRef.current) {
      let container = document.querySelector<HTMLDivElement>('#notifications');

      if (!container) {
        container = document.createElement('div');
        container.id = 'notifications';
        container.className = 'z-[999999]';
        document.body.append(container);
      }

      containerRef.current = container;
    }

    const uniqueId = crypto.randomUUID();

    setQueue((prev) => [...prev, { id: uniqueId, props }]);
  };

  return { notification: notify };
}

export default useNotification;
