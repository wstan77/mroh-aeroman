import type { ApiPaginatedGetParams } from 'types/api';

export type CustomerForFamilyFleet = {
  id: string;
  aircraftManufacturer: string;
  familyFleetName: string;
  bodyType: 'NARROW BODY' | 'WIDE BODY';
  status: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastModifiedBy: string;
  previousVersionId: string;
};

export type FamilyFleetForParametersGetParams = ApiPaginatedGetParams & {
  searchText?: string;
};
