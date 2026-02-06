import type { ApiPaginatedGetParams } from 'types/api/api';

export interface EventSizingParameters {
  dynamicEventSizingId: string;
  revisionId: string;
  hangarId: string;
  hangarName: string;
  fleetTypeId: string;
  fleetTypeName: string;
  fleetTypeSize: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastModifiedBy: string;
}

export type EventSizingForParametersGetParams = ApiPaginatedGetParams & {
  searchText?: string;
};
