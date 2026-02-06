import type { Dispatch, SetStateAction } from 'react';

import { Table } from 'components';

import { eventLogColumns } from './event-information-data';

import type { ChangeLog } from './event-information-types';
import type { ApiPaginatedGetParams, ApiPagination } from 'types';

type EventInformationChangeLogProps = {
  data: ChangeLog[];
  pagination?: ApiPagination;
  onPaginationChange?: Dispatch<SetStateAction<ApiPaginatedGetParams>>;
};

function EventInformationChangeLog({ data, pagination, onPaginationChange }: EventInformationChangeLogProps) {
  return (
    <div>
      <Table
        columns={eventLogColumns}
        data={data}
        variant="inModalPagination"
        pagination={pagination}
        onPaginationChange={onPaginationChange}
      />
    </div>
  );
}

export default EventInformationChangeLog;
