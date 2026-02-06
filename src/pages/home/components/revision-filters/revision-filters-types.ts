import type { OpCo, RevisionGetParams, UseState } from 'types';

export type OpcoType = {
  name: string;
  code: string;
};

export type RevisionFiltersProps = {
  onSubmitFilters: UseState<RevisionGetParams>;
  opcosList: OpCo[];
};
