export const enum ReportType {
  BLH = 'BLHS_REVENUE_DATABASE',
  Forecast = 'REVENUE_BLHS_FORECAST',
  Duplication = 'DUPLICATE_EVENTS_REPORT',
  MSH = 'HSM_REPORT',
}

export const enum ReportOverflow {
  Enabled = 'ENABLED',
  Disabled = 'DISABLED',
}

export const enum ReportDistro {
  Linear = 'LINEAR',
  NonLinear = 'NON_LINEAR',
}

export const enum HMSVersion {
  BlhSummary = 'WITH_BLHS_SUMMARY',
  NoBlhSummary = 'WITHOUT_BLHS_SUMMARY',
  Blackout = 'BLACKOUT',
}

export enum ReportFlag {
  Financial = 'FINANCIAL',
  Operational = 'OPERATIONAL',
  Commercial = 'COMMERCIAL',
}
