import '@testing-library/jest-dom';

/**
 * This is a polyfill for the Blob constructor, which is not available in JSDOM.
 * It is required for the Blob constructor to work properly.
 * @see https://github.com/jsdom/jsdom/issues/2555
 */
import 'blob-polyfill';

import '../config/i18next';
import '../index.css';

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  value: vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  })),
});

Object.defineProperty(window, 'ResizeObserver', {
  writable: true,
  value: vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  })),
});

Object.defineProperty(document, 'startViewTransition', {
  writable: true,
  value: vi.fn((callback) => {
    callback();
  }),
});

Object.defineProperty(globalThis.navigator, 'serviceWorker', {
  value: {
    controller: {
      postMessage: () => {},
    },
    ready: Promise.resolve(),
    onmessage: () => {},
  },
  writable: true,
});

window.HTMLElement.prototype.scrollIntoView = vi.fn();
window.HTMLElement.prototype.hasPointerCapture = vi.fn();
window.HTMLElement.prototype.releasePointerCapture = vi.fn();
