import type { ApiPaginatedGetParams } from '../api';

export type Revision = {
  revisionCode: string;
  opCoId: string;
  revisionName: string;
  createdByName: string;
  isOfficialName: string;
  fromRevisionName: string;
  revisionType: string;
  revisionTypeName: string;
  year: number;
  week: number;
  comment: string;
  baseline: Date;
  closure: Date;
  dateUploaded: Date;
  lastUpdated: Date;
  createdBy: string;
  lastEditedBy: string;
  official: boolean;
  revisionId: string;
  fromRevision: string | null;
};

export type RevisionGet = {
  revisionId: string;
  revisionCode: number;
  opCoId: string;
  opCoName: string;
  fromRevision: string;
  revisionName: string;
  revisionType: string;
  revisionTypeName: string;
  year: number;
  week: number;
  comment: string;
  isOfficial: boolean;
  isOfficialName: string;
  baseline: string;
  closure: string;
  dateUploaded: string;
  lastUpdated: string;
  createdBy: string;
  createdByName: string;
  lastEditedBy: string;
};

export type RevisionGetParams = ApiPaginatedGetParams & {
  searchText?: string;
  opCoId?: string;
  revisionName?: string;
  revisionCode?: string;
  weekNumber?: string;
  isOfficial?: boolean;
  sortBy?: string;
  sortDirection?: string;
};

export type RevisionPostBody = {
  opCo: string;
  fromRevision: string;
  revisionName: string;
  revisionType: string;
  year: number;
  week: number;
  comment: string;
  baseline: string;
  closure: string;
};

export type RevisionFilterGetParams = ApiPaginatedGetParams & {
  searchText?: string;
};

export type RevisionFilter = {
  id: string;
  revisionCode: string;
  revisionName: string;
  revisionType: string;
  year: number;
  week: number;
};

export type SuggestionResult = {
  field: string;
  suggestions: string[];
};
