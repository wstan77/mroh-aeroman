import { t } from 'i18next';

import type { UploadsLogsMapperData } from './uploads-logs-types';
import type { ImportLogsFileUploadEntity } from 'types/api/parameters/import-logs';

export const uploadsLogsMapper: Record<ImportLogsFileUploadEntity, UploadsLogsMapperData> = {
  AIRCRAFT: {
    currentTab: t('pages.parameters.general-parameters-id'),
    currentSubmenuTab: t('pages.parameters.airCraft'),
  },
  CHECKTYPE: {
    currentTab: t('pages.parameters.general-parameters-id'),
    currentSubmenuTab: t('pages.parameters.check-type-id'),
  },
  DYNAMICEVENTSIZING: {
    currentTab: t('pages.parameters.revision-parameters-id'),
    currentSubmenuTab: t('local:pages.parameters.event-sizing.title'),
  },
  'ADJUSTMENT-BY-PERCENTAGE': {
    currentTab: 'blhs-revenue-management',
    currentSubmenuTab: 'blhs-revenue-adjustments',
  },
  'ADJUSTMENT-BY-FILE': {
    currentTab: 'blhs-revenue-management',
    currentSubmenuTab: 'blhs-revenue-adjustments',
  },
  'EVENT-ADD': {
    currentTab: 'events-management',
    currentSubmenuTab: 'revision-events',
  },
};
