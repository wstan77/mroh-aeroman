import type { RevenueOptionsParametersByTypeAndIdProps, RevenueOptionsParametersByTypeProps } from './types';
import type { RevenueOptionsParametersPathType } from 'types';

export const PARAMETERS = {
  AIRCRAFT: {
    DATA: 'parameters/aircraft',
    BY_ID: (aircraftId: string) => `parameters/aircraft/${aircraftId}`,
    PATTERN_BY_ID: (aircraftId: string) => `parameters/patterns/aircraft/${aircraftId}`,
    DELETE: 'parameters/aircraft/delete',
    EXCEL: {
      INDEX: 'parameters/aircraft/excel',
      TEMPLATE: 'parameters/aircraft/excel/template',
      BULK: 'parameters/aircraft/excel/bulk',
    },
    CSV: {
      INDEX: 'parameters/aircraft/csv',
      TEMPLATE: 'parameters/aircraft/csv/bulk/template',
      BULK: 'parameters/aircraft/csv/bulk',
    },
  },
  CUSTOMERS: {
    INDEX: 'parameters/customers',
    BY_ID: (customerId: string) => `parameters/customers/${customerId}`,
    EXCEL: 'parameters/customers/excel',
    CSV: 'parameters/customers/csv',
    DELETE: 'parameters/customers/delete',
  },
  FLEET_TYPE: {
    INDEX: 'parameters/fleet-types',
    DELETE: 'parameters/fleet-types/delete',
    BY_ID: (fleetTypeId: string) => `parameters/fleet-types/${fleetTypeId}`,
    CSV: 'parameters/fleet-types/csv',
    EXCEL: 'parameters/fleet-types/excel',
  },
  FAMILY_FLEET: {
    INDEX: 'parameters/family-fleet',
    BY_ID: (familyFleetId: string) => `parameters/family-fleet/${familyFleetId}`,
    EXCEL: 'parameters/family-fleet/excel',
    CSV: 'parameters/family-fleet/csv',
    DELETE: 'parameters/family-fleet/delete',
  },
  CHECK_TYPE: {
    INDEX: 'parameters/check-types',
    BY_ID: (checkTypeId: string) => `parameters/check-types/${checkTypeId}`,
    DELETE: 'parameters/check-types/delete',
    EXCEL: {
      TEMPLATE: 'parameters/check-types/excel/template',
    },
  },
  TYPE_OF_REVISION: {
    INDEX: 'parameters/type-of-revision',
    BY_ID: (typeOfRevisionId: string) => `parameters/type-of-revision/${typeOfRevisionId}`,
    EXCEL: 'parameters/type-of-revision/excel',
    CSV: 'parameters/type-of-revision/csv',
    DELETE: 'parameters/type-of-revision/delete',
  },
  BLOCK_RESTRICTION: {
    INDEX: (revisionId: string) => `revisions/${revisionId}/block-restrictions`,
    DATA: 'revisions/block-restrictions',
    BY_ID: (id: string) => `revisions/block-restrictions/${id}`,
    EXCEL: 'revisions/block-restrictions/excel',
    CSV: 'revisions/block-restrictions/csv',
    DELETE: 'revisions/block-restrictions/delete',
  },
  PATTERNS_CHECK_TYPES: {
    INDEX: 'parameters/patterns/check-types',
    BY_ID: (checkTypeId: string) => `parameters/patterns/check-types/${checkTypeId}`,
  },
  PATTERNS_FLEET_TYPES: {
    INDEX: 'parameters/patterns/fleet-types',
  },
  LINES: {
    INDEX: 'parameters/lines',
    FIND: 'parameters/lines/find',
    DELETE: 'parameters/lines/delete',
    BY_ID: (lineId: string) => `parameters/lines/${lineId}`,
    EXCEL: 'parameters/lines/excel',
    CSV: 'parameters/lines/csv',
  },
  CATEGORY: {
    INDEX: 'parameters/categories',
    BY_ID: (categoryId: string) => `parameters/categories/${categoryId}`,
    EXCEL: 'parameters/categories/excel',
    CSV: 'parameters/categories/csv',
    DELETE: 'parameters/categories/delete',
  },
  HEAT_MAP: {
    INDEX: (revisionId: string) => `revisions/${revisionId}/heat-maps`,
    BY_ID: (id: string) => `revisions/heat-maps/${id}`,
    DATA: 'revisions/heat-maps',
    EXCEL: (revisionId: string) => `revisions/${revisionId}/heat-maps/excel`,
    CSV: (revisionId: string) => `revisions/${revisionId}/heat-maps/csv`,
    DELETE: 'revisions/heat-maps/delete',
  },
  REVISIONS: {
    BY_ID: {
      LINE: {
        LINES: (revisionId: string) => `revisions/${revisionId}/params/lines`,
        LINES_WITH_HANGAR: (revisionId: string) => `revisions/${revisionId}/params/lines/with-hangar`,
        LINES_BY_LINE_ID: (revisionId: string, lineId: string) => `revisions/${revisionId}/params/lines/${lineId}`,
        EXPORTS: (revisionId: string) => `revisions/${revisionId}/params/lines/export`,
        FIND: (revisionId: string) => `revisions/${revisionId}/params/lines/find`,
      },
      HANGAR: {
        INDEX: (revisionId: string) => `revisions/${revisionId}/hangars`,
        BY_HANGAR_ID: (revisionId: string, hangarId: string) => `revisions/${revisionId}/hangars/${hangarId}`,
        EXCEL: (revisionId: string) => `revisions/${revisionId}/hangars/excel`,
        CSV: (revisionId: string) => `revisions/${revisionId}/hangars/csv`,
        DELETE: (revisionId: string, hangarId: string) => `revisions/${revisionId}/hangars/${hangarId}`,
      },
      DYNAMIC_EVENT_SIZING: {
        INDEX: (revisionId: string) => `revisions/${revisionId}/dynamic-event-sizing`,
        EXCEL: (revisionId: string) => `revisions/${revisionId}/dynamic-event-sizing/excel`,
        CSV: (revisionId: string) => `revisions/${revisionId}/dynamic-event-sizing/csv`,
        DELETE: (eventSizingId: string) => `revisions/dynamic-event-sizing/${eventSizingId}`,
        EVENT_UPDATE: (eventSizingId: string) => `revisions/dynamic-event-sizing/${eventSizingId}`,
        CREATE: 'revisions/dynamic-event-sizing',
        TEMPLATE: 'revisions/dynamic-event-sizing/excel/template',
      },
    },
  },
  IMPORT_LOGS: {
    INDEX: 'parameter/import-logs',
    FILE_UPLOAD: 'parameter/import-logs/file-upload',
    BY_ID: {
      STATUS: (importLogId: string) => `parameter/import-logs/${importLogId}/status`,
    },
  },
  OP_CO: {
    FIND: 'parameters/opcos/find',
  },
} as const;

export const REVISIONS = {
  INDEX: 'revisions',
  SEARCH: 'revisions/search',
  SUGGESTIONS: 'revisions/suggestions',
  GET_OFFICIAL: (opcoId: string) => `revisions/opco/${opcoId}/get_official`,
  REPORT_LOGS: 'revisions/report-logs',
  REVENUE_OPTIONS: {
    PARAMETERS: {
      BY_TYPE: {
        INDEX: (type: RevenueOptionsParametersPathType) => `revisions/revenue_options/parameters/${type}`,
        DELETE: (type: RevenueOptionsParametersPathType) => `revisions/revenue_options/parameters/${type}/delete`,
        BY_TYPE_AND_ID: (props: RevenueOptionsParametersByTypeAndIdProps) => `revisions/revenue_options/parameters/${props?.type}/${props?.id}`,
      },
    },
  },
  BLHS: 'blh/aggregate',
  BY_ID: {
    INDEX: (revisionId: string) => `revisions/${revisionId}`,
    ASSIGN_RATES: (revisionId: string) => `revisions/${revisionId}/rates/assign`,
    DELETE: (revisionId: string) => `revisions/${revisionId}`,
    ICONS: {
      FLAG_ICONS: {
        DATA: (revisionId: string) => `revisions/${revisionId}/flag-icons`,
        PAGINATED: (revisionId: string) => `revisions/${revisionId}/flag-icons/paginated`,
      },
    },
    FLAGS: {
      DATA: (revisionId: string) => `revisions/${revisionId}/flags`,
      BY_ID: (revisionId: string, flagId: string) => `revisions/${revisionId}/flags/${flagId}`,
      EXCEL: (revisionId: string) => `revisions/${revisionId}/flags/excel`,
      CSV: (revisionId: string) => `revisions/${revisionId}/flags/csv`,
      BATCH: (revisionId: string) => `revisions/${revisionId}/flags/batch`,
    },
    HOlIDAY: (revisionId: string | number) => `revisions/${revisionId}/holidays`,
    HOLIDAY_SEARCH: (revisionId: string | number) => `revisions/${revisionId}/holidays/search`,
    REVENUE_OPTIONS: {
      PARAMETERS: {
        BY_TYPE: {
          INDEX: (props: RevenueOptionsParametersByTypeProps) => `revisions/${props?.revisionId}/revenue_options/parameters/${props?.type}`,
          EXCEL: (props: RevenueOptionsParametersByTypeProps) => `revisions/${props?.revisionId}/revenue_options/parameters/${props?.type}/excel`,
          CSV: (props: RevenueOptionsParametersByTypeProps) => `revisions/${props?.revisionId}/revenue_options/parameters/${props?.type}/csv`,
        },
      },
      RATES: {
        INDEX: (revisionId: string) => `revisions/${revisionId}/rates`,
        EXCEL: (revisionId: string) => `revisions/${revisionId}/rates/excel`,
        CSV: (revisionId: string) => `revisions/${revisionId}/rates/csv`,
        DELETE: (revisionId: string) => `revisions/${revisionId}/rates/delete`,
        BY_ID: (revisionId: string, rateId: string) => `revisions/${revisionId}/rates/${rateId}`,
      },
    },
    SEARCH: (revisionId: string) => `bff/revisions/${revisionId}/events/search`,
    EVENTS_DOWNLOAD: (revisionId: string) => `bff/revisions/${revisionId}/events`,
    ADJUSTMENTS: (revisionId: string) => `revisions/${revisionId}/adjustments`,
  },
  HOLIDAY: {
    DATA: 'revisions/holidays',
    BY_ID: (holidayId: string | number) => `revisions/holidays/${holidayId}`,
    DELETE: 'revisions/holidays/delete',
    DOWLOAD_EXCEL: 'revisions/holidays/excel',
    DOWLOAD_CSV: 'revisions/holidays/csv',
  },
} as const;

export const USERS = {
  ME: 'users/me',
} as const;

export const REVENUE_OPTIONS = {
  INDEX: (revisionID: string, type: string) => `revisions/${revisionID}/parameters/revenue_options/${type}`,
  CREATE: (type: string) => `revisions/revenue_options/parameters/${type}`,
  BY_ID: (type: string, id: string) => `revisions/parameters/revenue_options/${type}/${id}`,
  DELETE: (type: string) => `revisions/parameters/revenue_options/${type}delete`,
  EXCEL: (revisionID: string, type: string) => `revisions/${revisionID}/revenue_options/parameters/${type}/excel`,
  CSV: (revisionID: string, type: string) => `revisions/${revisionID}/revenue_options/parameters/${type}/csv`,
};

export const EVENTS = {
  CREATE: (revisionID: string) => `revisions/${revisionID}/events`,
  UPDATED: (revisionID: string, eventId: string) => `revisions/${revisionID}/events/${eventId}`,
  DELETE: (eventId: string) => `revisions/events/${eventId}`,
  CHANGE_LOG: (eventId: string) => `revisions/events/${eventId}/audit`,
  EXCEL_CREATE_TEMPLATE: 'revisions/events/template?type=create',
  EXCEL_UPDATE_TEMPLATE: 'revisions/events/template?type=update',
};

export const DYNAMIC_VIEW = {
  GET_EVENTS: (revisionID: string) => `bff/dynamic-view/${revisionID}/events`,
  GET_SINGLE_EVENT: (eventId: string) => `bff/events/${eventId}`,
  START_SESSION: 'bff/dynamic-view/session',
  REDO_EVENT: 'bff/dynamic-view/redo',
  UNDO_EVENT: 'bff/dynamic-view/undo',
  BULK_UPDATE: (revisionID: string) => `bff/events/bulkUpdate/${revisionID}`,
  BULK_DELETE: () => 'bff/events/bulkDelete',
  EVENT_FLAGS: (eventId: string) => `bff/events/${eventId}/flags`,
};

export const SYNC = {
  WORK_ORDERS: 'sync/work-orders',
  FLAGS: 'sync/flags',
  NON_LINEAR: 'sync/non-linear-distribution',
  APPLY_MERGE: 'sync/apply-merge',
  EVENT_LOGS: 'sync/event-logs',
};

export const REPORTS = {
  INDEX: 'reports',
};

const ENDPOINTS = {
  PARAMETERS,
  REVISIONS,
  USERS,
  REVENUE_OPTIONS,
  EVENTS,
  DYNAMIC_VIEW,
  SYNC,
  REPORTS,
} as const;

export default ENDPOINTS;
