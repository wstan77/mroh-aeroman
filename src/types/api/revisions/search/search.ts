export type SearchRevision = {
  revisionCode: string;
  revisionName: string;
  revisionType: 'Scenario' | 'Budget' | 'Forecast';
  year: number;
  week: number;
};

export type SearchRevisionGetParams = {
  searchText?: string;
  limit?: number;
};
