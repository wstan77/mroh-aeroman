/**
 * Symbol for React elements.
 * @version 18.3.1
 */
const REACT_ELEMENT = Symbol.for('react.element');

/**
 * Checks if two values are equal, including nested objects and arrays.
 *
 * @param value1 - The first value to compare.
 * @param value2 - The second value to compare.
 * @returns `true` if the values are equal, `false` otherwise.
 */
function isEqual(value1: unknown, value2: unknown) {
  if (Object.is(value1, value2)) {
    return true;
  }

  if (typeof value1 !== typeof value2) {
    return false;
  }

  if (value1 instanceof Date && value2 instanceof Date) {
    return value1.getTime() === value2.getTime();
  }

  if (value1 instanceof RegExp && value2 instanceof RegExp) {
    return value1.toString() === value2.toString();
  }

  if (value1 instanceof Map && value2 instanceof Map) {
    if (value1.size !== value2.size) {
      return false;
    }

    for (const [key, value] of value1) {
      if (!isEqual(value, value2.get(key))) {
        return false;
      }
    }

    return true;
  }

  if (value1 instanceof Set && value2 instanceof Set) {
    if (value1.size !== value2.size) {
      return false;
    }

    for (const value of value1) {
      if (!value2.has(value)) {
        return false;
      }
    }

    return true;
  }

  if (typeof value1 === 'object' && typeof value2 === 'object') {
    if (value1 === null || value2 === null) {
      return value1 === value2;
    }

    if (Array.isArray(value1) && Array.isArray(value2)) {
      if (value1.length !== value2.length) {
        return false;
      }

      for (let key = 0; key < value1.length; key += 1) {
        if (!isEqual(value1[key], value2[key])) {
          return false;
        }
      }

      return true;
    }

    const keys1 = Object.keys(value1);
    const keys2 = Object.keys(value2);

    if (keys1.length !== keys2.length) {
      return false;
    }

    const localValue1 = value1 as Record<string, unknown>;
    const localValue2 = value2 as Record<string, unknown>;

    if (localValue1.$$typeof === REACT_ELEMENT || localValue2.$$typeof === REACT_ELEMENT) {
      return isEqual(localValue1.props, localValue2.props);
    }

    for (const key of keys1) {
      if (!isEqual(localValue1[key], localValue2[key])) {
        return false;
      }
    }

    return true;
  }

  return value1 === value2;
}

export default isEqual;
