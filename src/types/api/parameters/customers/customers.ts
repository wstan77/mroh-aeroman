import type { ApiPaginatedGetParams } from 'types/api/api';

export type CustomerForParameters = {
  id: string;
  name: string;
  code: string;
  colorHex: string;
  status: string;
  createdAt: string;
};

export type CustomerForParametersGetParams = ApiPaginatedGetParams & {
  searchText?: string;
  customerName?: string;
  customerCode?: string;
  color?: string;
  sortBy?: string;
  sortDirection?: string;
};

export type CustomerForParametersPutBody = {
  name?: string;
  code?: string;
  colorHex?: string;
};

export type CustomerForParametersPostBody = {
  name: string;
  code: string;
  colorHex: string;
};
