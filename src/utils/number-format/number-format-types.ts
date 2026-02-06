export type NumberFormatProps = Omit<Intl.NumberFormatOptions, 'style' | 'currency'> & {
  value: unknown;
  locale?: string;
  style?: 'decimal' | 'currency' | 'percent' | 'unit';
  currency?: string;
};
