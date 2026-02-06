import { useState } from 'react';

import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { Table } from 'components';
import { TIME } from 'constants/default';
import { REVISIONS } from 'constants/endpoints';
import { useLockBackButton, useReactQuery } from 'hooks';
import { SearchSection } from 'pages/parameters/components';
import { getSortSParams } from 'utils';

import { DEFAULT, ENDPOINTS } from '../../../../constants';

import { blockRestrictionColumns, initialBlockRestrictionFormState } from './block-restriction-data';
import BlockRestrictionDeleteModal from './block-restriction-delete-modal';
import BlockRestrictionModal from './block-restriction-modal';

import type { BlockRestrictionFormState, BlockRestrictionQueryParams } from './block-restriction-types';
import type { Row } from '@tanstack/react-table';
import type { ApiResponse, BlockRestriction as BlockRestrictionType, Revision, SortCriteria } from 'types';

function BlockRestriction() {
  const [queryParams, setQueryParams] = useState<BlockRestrictionQueryParams>({ ...DEFAULT.PAGINATION.FIVE_PAGE_SIZE });
  const [open, setOpen] = useState(false);
  const [formState, setFormState] = useState<BlockRestrictionFormState>(initialBlockRestrictionFormState);
  const [selectedLine, setSelectedLine] = useState('');

  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [idToDelete, setIdToDelete] = useState('');

  const { revisionId } = useParams();

  useLockBackButton(open);

  const { t } = useTranslation();
  const { response, isFetching, error, refetch } = useReactQuery<ApiResponse<BlockRestrictionType>>({
    url: ENDPOINTS.PARAMETERS.BLOCK_RESTRICTION.INDEX(revisionId || ''),
    searchParams: {
      ...queryParams,
      page: queryParams.pageIndex,
    },
  });

  const { response: revisionResponse } = useReactQuery<Revision>({
    url: REVISIONS.BY_ID.INDEX(revisionId ?? ''),
    enabled: Boolean(revisionId),
    gcTime: TIME.ONE_DAY,
    staleTime: TIME.ONE_DAY,
  });

  const onSearchChange = (value: string) => {
    setQueryParams((prev) => ({
      ...prev,
      searchText: value,
      pageIndex: 0,
    }));
  };

  const onCreateClick = () => {
    setOpen(true);
    setFormState(initialBlockRestrictionFormState);
  };

  const onEditClick = (blockRestriction: Row<BlockRestrictionType>) => {
    const initialDate = dayjs(blockRestriction.original.initialDate).toDate();
    const endDate = dayjs(blockRestriction.original.endDate).toDate();

    setFormState({
      isNew: false,
      selectedBlockRestriction: blockRestriction.original,
      values: {
        lineId: blockRestriction.original.lineCode,
        initialDate,
        endDate,
        description: blockRestriction.original.description,
      },
    });

    setOpen(true);
  };

  const onDeleteClick = (row: Row<BlockRestrictionType>) => {
    const { blockRestrictionId, lineName } = row.original;

    setSelectedLine(lineName);
    setIdToDelete(blockRestrictionId);
    setOpenDeleteModal(true);
  };

  const onOrder = (input: SortCriteria) => {
    const { sortBy, sortDirection } = getSortSParams(input);

    setQueryParams((prev) => ({
      ...prev,
      sortBy,
      sortDirection,
    }));
  };

  return (
    <div className="flex flex-col gap-4">
      <SearchSection
        setSearchValue={onSearchChange}
        SearchProps={{
          placeholder: t('pages.parameters.block-restriction-parameters.search'),
        }}
        rightSection={[
          {
            type: 'download',
            ButtonProps: {
              searchText: queryParams.searchText || '',
              path: ENDPOINTS.PARAMETERS.BLOCK_RESTRICTION.INDEX(revisionId || ''),
              filename: 'BlockRestriction',
            },
          },
          {
            type: 'create',
            ButtonProps: { children: t('pages.parameters.block-restriction-parameters.add'), onClick: onCreateClick },
          },
        ]}
      />

      <Table
        columns={blockRestrictionColumns}
        data={response?.data?.items}
        pagination={response?.data?.pagination}
        onPaginationChange={setQueryParams}
        error={error}
        loading={isFetching}
        orderHeaders={[
          t('pages.parameters.block-restriction-parameters.table.headers.line-id'),
          t('pages.parameters.block-restriction-parameters.table.headers.initial-date-id'),
          t('pages.parameters.block-restriction-parameters.table.headers.end-date-id'),
        ]}
        onOrder={onOrder}
        actions={{
          onEdit: onEditClick,
          onDelete: onDeleteClick,
        }}
      />

      {open && (
        <BlockRestrictionModal
          open={open}
          setOpen={setOpen}
          invalidate={refetch}
          formState={formState}
          revisionId={revisionId || ''}
          opcoId={revisionResponse?.data?.opCoId || ''}
        />
      )}

      <BlockRestrictionDeleteModal
        open={openDeleteModal}
        setOpen={setOpenDeleteModal}
        invalidate={refetch}
        blockRestrictionIds={[idToDelete]}
        selectedLine={selectedLine}
      />
    </div>
  );
}

export default BlockRestriction;
