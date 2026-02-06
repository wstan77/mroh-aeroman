/**
 * Determines if there are changes between two objects.
 * - Compares the values of each key in the `originalValues` object with the corresponding values in the `currentValues` object.
 * - If any value differs, it returns `true`.
 * - If all values are the same, it returns `false`.
 *
 * @template T - The type of the objects being compared. Must be an object.
 * @param originalValues - The original object to compare against.
 * @param currentValues - The current object to compare.
 * @returns `true` if there are differences between the two objects, `false` otherwise.
 *
 * @example
 * const original = { name: "John", age: 30 };
 * const current = { name: "John", age: 31 };
 *
 * hasChanges(original, current); // Returns true
 *
 * const current2 = { name: "John", age: 30 };
 * hasChanges(original, current2); // Returns false
 */

function hasChanges<T extends object>(originalValues: T, currentValues: T): boolean {
  return Object.keys(originalValues).some((key) => {
    const originalValue = originalValues[key as keyof T];
    const currentValue = currentValues[key as keyof T];

    if (originalValue instanceof Date && currentValue instanceof Date) {
      return originalValue.getTime() !== currentValue.getTime();
    }

    return originalValue !== currentValue;
  });
}

export default hasChanges;
