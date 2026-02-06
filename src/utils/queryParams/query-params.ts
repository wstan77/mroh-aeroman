import type { SortCriteria } from 'types/utils';

function getSortSParams(input: SortCriteria) {
  const sortByKeys = [];
  const sortDirections = [];

  for (const [key, value] of Object.entries(input)) {
    if (value !== 'none') {
      sortByKeys.push(key);
      sortDirections.push(value);
    }
  }

  const sortBy = sortByKeys.join(',');
  const sortDirection = sortDirections.join(',');

  return { sortBy, sortDirection };
}

export default getSortSParams;
