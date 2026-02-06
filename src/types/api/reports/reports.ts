export type ReportLogGetParams = {
  type?: string;
  status?: string[];
  page: number;
  pageSize: number;
  size: number;
};

export interface ReportsLogs {
  id: string;
  downloadUrl: string;
  startedAt: Date;
  finishedAt: Date;
  status: string;
  type: string;
}
