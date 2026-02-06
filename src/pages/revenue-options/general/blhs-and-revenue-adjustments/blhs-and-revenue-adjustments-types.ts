import type { ApiPaginatedGetParams, UseState } from 'types';

export type BlhsAndRevenueAdjustmentsQueryParams = ApiPaginatedGetParams & {
  searchText?: string;
  sortDirection?: string;
  sortBy?: string;
  sort?: string;
};

export type BlhsAndRevenueAdjustmentsDeleteModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
};
