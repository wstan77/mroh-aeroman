declare global {
  interface Window {
    chrome: Record<string, unknown>;
    mozInnerScreenX: number;
    mozInnerScreenY: number;
    webkitIndexedDB: Record<string, unknown>;
  }
}

/**
 * Checks if the current browser is Chromium-based.
 * @returns {boolean} True if the browser is Chromium-based, false otherwise.
 */
export const isChromium = window.chrome !== undefined;

/**
 * Checks if the current browser is Gecko-based (Firefox).
 * @returns {boolean} True if the browser is Gecko-based, false otherwise.
 */
export const isGecko = [window.mozInnerScreenX, window.mozInnerScreenY].every((value) => value !== undefined);

/**
 * Checks if the current device has a touch display.
 * @returns {boolean} True if the device has a touch display, false otherwise.
 */
export const isTouchDisplay = [Boolean(window.ontouchstart), navigator.maxTouchPoints > 0].includes(true);

/**
 * Checks if the current browser is WebKit-based.
 * @returns {boolean} True if the browser is WebKit-based, false otherwise.
 */
export const isWebkit = window.webkitIndexedDB !== undefined;

/**
 * Checks if the current environment is development.
 * - based on `process.env.NODE_ENV`
 * @returns {boolean} `true` if NODE_ENV === 'development'
 * @returns {boolean} `false` if NODE_ENV !== 'development'
 */
export const isDevelopment = process.env.NODE_ENV === 'development';

/**
 * A simple empty array.
 * - Prevents usage of referential-type values as default props in object destructuring.
 * @see https://eslint-react.xyz/docs/rules/no-unstable-default-props
 */
export const emptyArray = [];

/**
 * A simple empty object.
 * - Prevents usage of referential-type values as default props in object destructuring.
 * @see https://eslint-react.xyz/docs/rules/no-unstable-default-props
 */
export const emptyObject = {};
