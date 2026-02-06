export function hasNoExtraSpaces(value: string) {
  return !(value !== value.trimStart() || value !== value.trimEnd() || /\s{2,}/.test(value));
}

export function maxAllowedIntergerDigits(value: string, maxDigits: number) {
  return value?.split('.')?.[0]?.length <= maxDigits;
}

export function maxAllowedDecimalDigits(value: string, maxDigits: number) {
  return !value?.split('.')?.[1]?.length || value?.split('.')?.[1]?.length <= maxDigits;
}

export function isValidUUID(value: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  return uuidRegex.test(value);
}

export function hasNoSpaces(value: string): boolean {
  return !/\s/.test(value);
}

export function hasCapitalizedFirstLetter(value: string): boolean {
  if (!value) {
    return false;
  }

  const firstChar = value.charAt(0);

  return firstChar === firstChar.toUpperCase();
}
