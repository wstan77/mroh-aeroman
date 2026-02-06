import type { ApiPaginatedGetParams } from 'types/api/api';

export type CategoryParameters = {
  categoryId: string;
  categoryName: string;
  initialProbability: number;
  endProbability: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastModifiedBy: string;
  previousVersionId: string;
};

export type CategoryForParametersGetParams = ApiPaginatedGetParams & {
  searchText?: string;
};

export type CategoryTypeForm = {
  categoryName: string;
  initialProbability: number | null;
  endProbability: number | null;
};
