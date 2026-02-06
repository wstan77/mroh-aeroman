export type SyncLog = {
  id: string;
  startedAt: Date;
  finishedAt: Date;
  status: string;
  type: string;
  events: Event[];
  formattedStartedAt: string;
  formattedFinishedAt: string;
  successfulEventCount: number;
  failedEventCount: number;
  totalEventCount: number;
};

export type syncLogGetParams = {
  type?: string;
  status?: string[];
  page: number;
  size: number;
  pageSize?: number;
};

interface Event {
  workOrderNumber: string;
  dateIn: Date;
  dateOut: Date;
  customerCode: string;
  checkTypeName: string;
  additionalInformation: string;
  tailNumber: string;
  fleetTypeName: string;
  status: string;
  formattedDateIn: string;
  formattedDateOut: string;
  successful: boolean;
}
