/// <reference lib="webworker" />

// eslint-disable-next-line no-restricted-globals
const service = self;

service.addEventListener('install', () => {
  service.skipWaiting();
});

function notify(msg) {
  const clientList = service.clients.matchAll();

  return clientList.then((clients) => {
    for (const client of clients) {
      client.postMessage(msg);
    }
  });
}

service.addEventListener('message', (event) => {
  const msg = event.data;
  const leadId = msg.tabId;

  switch (msg.type) {
    case 'claim': {
      notify({ type: 'sync', tabId: leadId });

      break;
    }

    case 'logout': {
      notify({ type: 'logout', tabId: msg.tabId, reason: msg.reason });

      break;
    }

    case 'login': {
      notify({ type: 'login' });

      break;
    }

    case 'refresh': {
      notify({ type: 'refresh' });

      break;
    }

    case 'unload': {
      notify({ type: 'unload', tabId: leadId });

      break;
    }

    default: {
      console.error('Unknown message type:', msg);
    }
  }
});
