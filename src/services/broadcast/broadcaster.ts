import type { BroadcastSubscribe, BroadcastUnsubscribe, ControlPackage } from 'types/stream';

const sourceId = crypto.randomUUID();
let intervalId = setInterval(tick, 1000);
let isLeading = document.visibilityState === 'visible';

window.addEventListener('beforeunload', () => {
  // tab close or refresh
  send({ type: 'unload' });
});

document.addEventListener(
  'mouseenter',
  () => {
    if (isLeader()) {
      return;
    }

    send({ type: 'claim' });
  },
  true,
);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    intervalId = setInterval(tick, 1000);
    send({ type: 'claim' });
    tick();
  } else {
    clearInterval(intervalId);
    send({ type: 'unload' });
  }
});

navigator.serviceWorker.onmessage = listen;

navigator.serviceWorker.ready.then(() => send({ type: 'claim' })).catch(console.error);

function isBroadcastPackage(source: unknown): source is ControlPackage {
  if (typeof source !== 'object' || source === null) {
    return false;
  }

  return 'type' in source && typeof source.type === 'string';
}

const subscribers: Set<BroadcastSubscribe> = new Set();

function changeLead(leadId: string): void {
  isLeading = sourceId === leadId;

  for (const callback of subscribers) {
    callback({ type: 'sync', tabId: leadId });
  }
}

function subscribe(subscription: BroadcastSubscribe): BroadcastUnsubscribe {
  subscribers.add(subscription);

  return () => subscribers.delete(subscription);
}

function tick(): void {
  for (const sub of subscribers) {
    sub({ type: 'refresh', tabId: sourceId });
  }
}

function listen(msg: MessageEvent): void {
  const data: unknown = msg.data;

  if (!isBroadcastPackage(data)) {
    console.warn('Broadcast: unknown message', data);

    return;
  }

  if (data.tabId === sourceId) {
    // from self
    if (data.type === 'sync') {
      changeLead(data.tabId);
    }

    return;
  }

  const visible = document.visibilityState === 'visible';

  // some tab when to background or closed
  if (visible && data.type === 'unload') {
    send({ type: 'claim' });
  }

  if (data.type === 'sync') {
    changeLead(data.tabId);
  }

  for (const sub of subscribers) {
    sub(data);
  }
}

function send(pack: Omit<ControlPackage, 'tabId'>): void {
  const evt = pack.type;

  if (evt === 'unload') {
    changeLead('');
  }

  const worker = navigator.serviceWorker.controller;

  if (!worker) {
    console.error('No active Service Worker');

    return;
  }

  const completePack = { ...pack, tabId: sourceId };

  worker?.postMessage(completePack);
}

function isLeader(): boolean {
  return isLeading;
}

export const broadcaster = {
  send,
  subscribe,
  isLeader,
  sourceId,
} as const;
