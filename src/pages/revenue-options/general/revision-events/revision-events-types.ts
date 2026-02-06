import type { ApiPaginatedGetParams, UseState } from 'types';

export type RevisionEventQueryParams = ApiPaginatedGetParams & {
  searchText?: string;
  searchByDate?: string;
  dateIn?: string;
  sortBy?: string;
  sort?: string;
  sortDirection?: string;
};

export type RevisionEventsDeleteModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
};
