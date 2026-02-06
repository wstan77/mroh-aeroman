export type ImportLogsFileUploadEntity =
  | 'AIRCRAFT'
  | 'CHECKTYPE'
  | 'DYNAMICEVENTSIZING'
  | 'ADJUSTMENT-BY-PERCENTAGE'
  | 'ADJUSTMENT-BY-FILE'
  | 'EVENT-ADD';

export type ImportLogsFileUploadType = 'EXCEL';

export type ImportLogsFileUploadPostBody = {
  entity: ImportLogsFileUploadEntity;
  fileType: ImportLogsFileUploadType;
};

export type ImportLogsFileUploadResponse = {
  sasToken: string;
  blobUrl: string;
  importLogId: string;
  fileName: string;
};
