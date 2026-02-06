import type { ApiPaginatedGetParams } from 'types/api/';

export type Pattern = {
  patternId: string;
  patternName: string;
  description: string;
  blobUrl: string;
  thumbnailUrl: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastModifiedBy: string;
  previousVersionId: string;
};

export type PatternForParametersGetParams = ApiPaginatedGetParams & {
  searchText?: string;
};

export interface AircraftPattern {
  patternId: string;
  patternName: string;
  description: string;
  blobUrl: string;
  blobName: string;
  thumbnailUrl: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastModifiedBy: string;
  previousVersionId: string;
}
export interface CheckTypePattern {
  patternId: string;
  patternName: string;
  description: string;
  blobUrl: string;
  blobName: string;
  thumbnailUrl: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastModifiedBy: string;
  previousVersionId: string;
}
