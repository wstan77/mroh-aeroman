import { isEmpty } from 'utils';

import type { SelectOption } from 'components/select';

export function searchQueryEnabler<T>({ searchQuery, options }: { searchQuery: string; options: SelectOption<T>[] }) {
  const isQueryValueNotInOptions = options.every((option) => option.name !== searchQuery);
  const isQueryValueNotEmpty = !isEmpty(searchQuery);

  return isQueryValueNotEmpty && isQueryValueNotInOptions;
}
