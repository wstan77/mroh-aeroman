export const REVENUE_OPTIONS_VALIDATIONS = {
  RUBRIC_VALUE: /^(?: |\d{1,10}|\d{1,10}\.\d{2,5})$/,
} as const;

const DEFAULT = {
  REVENUE_OPTIONS_VALIDATIONS,
} as const;

export default DEFAULT;
