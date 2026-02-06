import type { NumberFormatProps } from './number-format-types';

/**
 * Formats a number according to the specified options.
 * @param props - The formatting options.
 * @returns The formatted number as a string.
 */
export function numberFormat(props: NumberFormatProps) {
  const { value, style = 'currency', currency = 'USD', locale = 'en-US', ...restOfProps } = props;
  const intl = new Intl.NumberFormat(locale, { ...restOfProps, style, currency });
  const input = Number(value);

  return intl.format(Number.isNaN(input) ? 0 : input);
}

export default numberFormat;
