import type { ApiPaginatedGetParams } from 'types/api/api';

export type CustomerForFleetType = {
  fleetTypeId: string;
  fleetTypeName: string;
  familyFleetId: string;
  familyFleetName: string;
  patternId: string;
  patternBlobUrl: string;
  description: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastModifiedBy: string;
  previousVersionId: string;
};

export type FleetTypeForParametersGetParams = ApiPaginatedGetParams & {
  searchText?: string;
  sortBy?: string;
  sortDirection?: string;
};

export type CustomerForFleetTypeForm = {
  familyFleetName: string;
  fleetTypeName: string;
  patternId: string;
  description: string;
};
