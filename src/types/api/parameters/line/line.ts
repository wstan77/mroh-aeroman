import type { ApiPaginatedGetParams } from 'types/api/api';

export type LineForParameters = {
  id: string;
  revisionId: string;
  hangarId: string;
  hangarCode: string;
  hangarName: string;
  lineCode: string;
  lineName: string;
  order: number;
  active: boolean;
  color: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastModifiedBy: string;
};

export type LineForParametersGetParams = ApiPaginatedGetParams & {
  searchText?: string;
};
