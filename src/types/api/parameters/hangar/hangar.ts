import type { ApiPaginatedGetParams } from 'types/api/api';

export type Hangar = {
  active: boolean;
  color: string;
  createdAt: Date;
  createdBy: string;
  familyFleets: {
    id: string;
    name: string;
  }[];
  hangarCode: string;
  hangarName: string;
  id: string;
  lastModifiedBy: string;

  order: number;
  overflow: boolean;
  previousVersionId?: string;
  status: string;
  updatedAt: Date;
};

export type HangarGetParams = ApiPaginatedGetParams & {
  hangarName?: string;
  searchText?: string;
  sortBy?: string;
  sortDirection?: string;
};

export type HangarPostBody = {
  active: boolean;
  color: string;
  familyFleetIds: string[];
  hangarCode: string;
  hangarName: string;
  order: number;
  overflow: boolean;
};

export type HangarPutBody = Partial<HangarPostBody>;

export type HangarDeleteBody = {
  hangarIds: string[];
};
