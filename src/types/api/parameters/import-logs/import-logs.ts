import type { ImportLogsFileUploadEntity, ImportLogsFileUploadType } from './file-upload';

export type ImportLogState = 'CREATED' | 'UPLOADED' | 'VALIDATION_FAILED' | 'PROCESSING' | 'COMPLETED';

export type ImportLogErrorType = {
  errorType: string;
  count: number;
  affectedRows: number[];
};

export type ImportLogErrorSummary = {
  totalRows: number;
  successfulRowCount: number;
  errorRowCount: number;
  errorTypes: ImportLogErrorType[];
};

export interface ImportLogError {
  row: number;
  columnName: string;
  columnIndex: number;
  message: string;
}

export interface ImportLogErrorRow {
  rowNumber: number;
  errors: ImportLogError[];
}

export interface SuccessfulRows {
  rowNumber: number;
  records: RecordElement[];
}

export interface RecordElement {
  rowNumber: number;
  record: RecordRecord;
}

export interface RecordRecord {
  revisionCode: number;
  revisionId: string;
  hangarId: string;
  fleetTypeId: string;
  fleetTypeSize: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastModifiedBy: string;
}

export type ImportLogDescription = {
  successfulRows: SuccessfulRows[];
  errorRows: ImportLogErrorRow[];
  uploadDetails?: {
    totalSuccessfulRecords: number;
    totalErrorRecords: number;
    totalRows: number;
  };
};

export type ImportLog = {
  importLogId: string;
  entity: ImportLogsFileUploadEntity;
  fileType: ImportLogsFileUploadType;
  fileName: string;
  state: ImportLogState;
  createdAt: Date;
  updatedAt: Date;
  description: ImportLogDescription;
  errorSummary: ImportLogErrorSummary;
  opcoCode: string;
  opcoId: string;
  opcoName: string;
  revisionCode: string;
  revisionId: string;
  revisionName: string;
};

export type ImportLogGetParams = {
  searchText?: string;
  states?: string[];
  sortBy?: string;
  sortDirection?: string;
  page: number;
  pageSize: number;
};

export type ImportLogByStatusPutBody = {
  status: ImportLogState;
};
