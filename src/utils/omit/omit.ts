/**
 * Removes specified keys from an object and returns a new object without those keys.
 *
 * @template T - The type of the object.
 * @template K - The type of the keys to be omitted.
 * @param {T} object - The object from which to omit keys.
 * @param {K[]} keys - The keys to be omitted from the object.
 */
function omit<T extends object, K extends keyof T>(object: T, keys: K[]) {
  const result = { ...object };

  for (const key of keys) {
    delete result[key];
  }

  return result as Omit<T, K>;
}

export default omit;
