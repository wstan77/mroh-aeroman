import type { ApiPaginatedGetParams } from 'types';

export type Rate = {
  id: string;
  revisionId: string;
  customerId: string;
  customerName: string;
  customerCode: string;
  year: number;
  level: number;
  fleetTypeId: string;
  fleetTypeName: string;
  checkTypeId: string;
  checkTypeName: string;
  opCoId: string;
  opCoName: string;
  airframeRate: number;
  backshopRate: number;
  engineeringRate: number;
  interiorsRate: number;
  ndtRate: number;
  componentsRate: number;
  paintRate: number;
  comments: string;
  createdAt: string;
  updatedAt: string;
};

export type RateGetParams = ApiPaginatedGetParams & {
  revisionId?: string;
  sortBy?: string;
  sortDirection?: string;
  searchText?: string;
  searchDate?: string;
  customerId?: string;
  year?: number;
  level?: number;
  checkTypeId?: string;
  fleetTypeId?: string;
};
