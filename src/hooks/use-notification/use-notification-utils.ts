import type { NotificationCreateProps } from './use-notification-types';

export function createNotificationGroup(params: NotificationCreateProps) {
  const { placement, initialGroup } = params;

  let existsGroup: HTMLDivElement | null;
  let group: HTMLDivElement;

  switch (placement) {
    case 'top-left': {
      existsGroup = document.querySelector<HTMLDivElement>('#notifications-top-left');

      if (existsGroup) {
        group = existsGroup;
      } else {
        group = initialGroup;
        group.setAttribute('id', 'notifications-top-left');
        group.style.top = '24px';
        group.style.left = '24px';
      }

      break;
    }

    case 'top-center': {
      existsGroup = document.querySelector<HTMLDivElement>('#notifications-top-center');

      if (existsGroup) {
        group = existsGroup;
      } else {
        group = initialGroup;
        group.setAttribute('id', 'notifications-top-center');
        group.style.top = '24px';
        group.style.right = '50%';
        group.style.transform = 'translateX(50%)';
      }

      break;
    }

    case 'top-right': {
      existsGroup = document.querySelector<HTMLDivElement>('#notifications-top-right');

      if (existsGroup) {
        group = existsGroup;
      } else {
        group = initialGroup;
        group.setAttribute('id', 'notifications-top-right');
        group.style.top = '24px';
        group.style.right = '24px';
      }

      break;
    }

    case 'bottom-left': {
      existsGroup = document.querySelector<HTMLDivElement>('#notifications-bottom-left');

      if (existsGroup) {
        group = existsGroup;
      } else {
        group = initialGroup;
        group.setAttribute('id', 'notifications-bottom-left');
        group.style.bottom = '24px';
        group.style.left = '24px';
      }

      break;
    }

    case 'bottom-center': {
      existsGroup = document.querySelector<HTMLDivElement>('#notifications-bottom-center');

      if (existsGroup) {
        group = existsGroup;
      } else {
        group = initialGroup;
        group.setAttribute('id', 'notifications-bottom-center');
        group.style.bottom = '24px';
        group.style.right = '50%';
        group.style.transform = 'translateX(50%)';
      }

      break;
    }

    default: {
      existsGroup = document.querySelector<HTMLDivElement>('#notifications-bottom-right');

      if (existsGroup) {
        group = existsGroup;
      } else {
        group = initialGroup;
        group.setAttribute('id', 'notifications-bottom-right');
        group.style.bottom = '24px';
        group.style.right = '24px';
      }

      break;
    }
  }

  if (!existsGroup) {
    group.style.display = 'flex';
    group.style.flexDirection = 'column';
    group.style.gap = '8px';
    group.style.position = 'fixed';
    group.style.zIndex = '2000';
    group.style.transition = '1s';
  }

  return group;
}
