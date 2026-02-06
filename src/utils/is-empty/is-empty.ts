/**
 * Checks if a value is empty.
 * - If the value is undefined, null, 0, or NaN, it returns `true`.
 * - If the value is an empty array, empty object, or empty string, it returns `true`
 * - Otherwise, it returns `false`.
 * @param value - The value to check.
 * @returns `true` if the value is empty, `false` otherwise.
 */
function isEmpty<T>(value: T | undefined | null): value is undefined | null {
  if (value === undefined || value === null || value === 0 || Number.isNaN(value)) {
    return true;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  if (typeof value === 'object' && Object.keys(value).length === 0) {
    return true;
  }

  return typeof value === 'string' && value.trim().length === 0;
}

export default isEmpty;
