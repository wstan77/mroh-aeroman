import type { ApiPaginatedGetParams } from 'types/api/api';

export type CheckTypeForParameters = {
  checkTypeId: string;
  checkTypeName: string;
  additionalInformation: string;
  patternId: string;
  patternBlobUrl: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastModifiedBy: string;
  previousVersionId: string;
};

export type CheckTypeForParametersGetParams = ApiPaginatedGetParams & {
  searchText?: string;
  sortBy?: string;
  sortDirection?: string;
};
