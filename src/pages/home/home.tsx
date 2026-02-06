import { useCallback, useEffect, useMemo, useState } from 'react';

import { Trans } from 'react-i18next';

import { Table } from 'components';
import DownloadButton from 'components/download-button';
import { NOTIFICATION_CLOSE_TIME, PAGINATION } from 'constants/default';
import ENDPOINTS, { PARAMETERS, REVISIONS } from 'constants/endpoints';
import { useLockBackButton, useNotification, useReactMutate, useReactQuery } from 'hooks';
import { revisionsStore } from 'store';
import { ApiErrorsEnum } from 'types/api/api';
import { getSortSParams } from 'utils';

import { HeroSection, RevisionFilters, SearchRevision } from './components';
import RevisionModal from './components/revision-modal';
import { initialRevisionFormState } from './components/revision-modal/revision-modal-data';
import { tableHeaders } from './home-data';
import HomeStyles from './home-styles';

import type { RevisionFormState } from './components/revision-modal/revision-modal-types';
import type { SortCriteria } from 'types';
import type { ApiResponse, OpCo, Revision, RevisionGetParams } from 'types/api';

const { container, table, filtersContainer } = HomeStyles();

function Home() {
  const [formState, setFormState] = useState<RevisionFormState>(initialRevisionFormState);
  const [searchParams, setSearchParams] = useState<RevisionGetParams>(PAGINATION.FIVE_PAGE_SIZE);
  const [openModal, setOpenModal] = useState<boolean>(false);
  const { mutate } = useReactMutate();
  const { notification } = useNotification();

  useLockBackButton(openModal);

  const { selectedRevisionId, resetAll } = revisionsStore.getState();

  const handleSearchText = (value: string) => {
    setSearchParams((prev) => ({
      ...prev,
      searchText: value,
      pageIndex: 0,
    }));
  };

  const transformedSearchParams = {
    ...searchParams,
    page: searchParams.pageIndex,
    opCoIds: searchParams.opCoId,
    revisionNames: searchParams.revisionName,
    revisionCodes: searchParams.revisionCode,
    weekNumbers: searchParams.weekNumber,
    opCoId: undefined,
    revisionName: undefined,
    revisionCode: undefined,
    weekNumber: undefined,
  };

  const { response, isFetching, error, debouncedRequest, refetch } = useReactQuery<ApiResponse<Revision>>({
    url: REVISIONS.INDEX,
    searchParams: transformedSearchParams,
  });

  useEffect(() => {
    if (selectedRevisionId) {
      resetAll();
    }
  }, [resetAll, selectedRevisionId]);

  useEffect(() => {
    if (searchParams) {
      refetch();
    }
  }, [searchParams, refetch]);

  const { items = [], pagination } = response?.data || {};

  const { response: opCoResponse } = useReactQuery<ApiResponse<OpCo>>({
    url: PARAMETERS.OP_CO.FIND,
    searchParams: {
      matchSize: 5,
      searchText: '',
    },
  });

  const { items: opCoItems = [] } = opCoResponse?.data || {};

  const onEditRevision = useCallback(
    (id: string) => {
      const currentRevision = items.find((item: Revision) => item.revisionId === id);

      if (!currentRevision) {
        return;
      }

      const revisionClosure = new Date(currentRevision.closure);
      const year = new Date(currentRevision.year, 0, 1);

      setFormState({
        ...formState,
        isNew: false,
        values: {
          ...formState.values,
          creationMethod: 'NEW_BLANK',
          isNew: false,
          opCo: currentRevision.opCoId,
          revisionName: currentRevision.revisionName,
          comment: currentRevision.comment,
          isOfficial: currentRevision.official,
          closure: revisionClosure,
          week: currentRevision.week.toString(),
          revisionType: currentRevision.revisionTypeName,
          year,
        },
        selected: {
          ...formState.selected,
          revisionId: currentRevision.revisionId,
          opCoId: currentRevision.opCoId,
          revisionType: currentRevision.revisionType,
        },
      });

      setOpenModal(true);
    },
    [items, formState],
  );

  const onDeleteRevision = useCallback(
    (id: string, onSuccessCallback: () => void) => {
      const currentRevision = items.find((item: Revision) => item.revisionId === id);

      mutate(
        {
          url: ENDPOINTS.REVISIONS.BY_ID.DELETE(id),
          method: 'DELETE',
        },
        {
          onSettled: (_response, error) => {
            const { data = { error: undefined } } = error ?? {};

            if (data?.error === ApiErrorsEnum.OFFICIAL_REVISION_CANNOT_BE_DELETED) {
              notification({
                variant: 'error',
                content: (
                  <Trans
                    i18nKey="texts.notifications.official-revision-cannot_be_deleted"
                    values={{
                      type: 'Revision',
                      name: currentRevision?.revisionName,
                    }}
                  />
                ),
                autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
              });
            } else if (data?.error === ApiErrorsEnum.DATA_INTEGRITY_VIOLATION) {
              notification({
                variant: 'error',
                content: (
                  <Trans
                    i18nKey="texts.notifications.data-integrity-violation"
                    values={{
                      type: 'Revision',
                      name: currentRevision?.revisionName,
                    }}
                  />
                ),
                autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
              });
            } else if (_response?.status === 204) {
              notification({
                variant: 'success',
                content: (
                  <Trans
                    i18nKey="texts.notifications.deleted-successfully"
                    values={{
                      type: 'Revision',
                      name: currentRevision?.revisionName,
                    }}
                  />
                ),
                autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
              });

              refetch();
              onSuccessCallback();
            }
          },
        },
      );
    },
    [items, mutate, notification, refetch],
  );

  const orderHeaders = useMemo(
    () =>
      tableHeaders({ onEditRevision, onDeleteRevision })
        .filter((header) => header.id !== 'actions')
        .map((header) => header.id) as string[],
    [onEditRevision, onDeleteRevision],
  );

  const onClickCreateRevision = () => {
    setFormState(initialRevisionFormState);

    setOpenModal(true);
  };

  const onOrder = (input: SortCriteria) => {
    const { sortBy, sortDirection } = getSortSParams(input);

    setSearchParams((prev) => ({
      ...prev,
      sortBy,
      sortDirection,
    }));
  };

  const activeFilters = Object.fromEntries(
    Object.entries({
      opCoIds: searchParams.opCoId,
      revisionNames: searchParams.revisionName,
      revisionCodes: searchParams.revisionCode,
      weekNumbers: searchParams.weekNumber,
      isOfficial: searchParams.isOfficial,
    }).filter(([_, value]) => value !== undefined && value !== null && value !== ''),
  ) as { [key: string]: string | number | boolean };

  const onSelectAnotherRevision = (revision?: Revision, formValues?: Record<string, string | undefined>) => {
    if (!revision) {
      return;
    }

    const year = new Date(revision.year, 0, 1);
    const revisionClosure = new Date(revision.closure);

    setFormState({
      ...formState,
      isNew: true,
      values: {
        ...formState.values,
        opCo: formValues?.opCo ?? '',
        creationMethod: 'from-existing-revision',
        fromRevision: revision.revisionName,
        revisionName: revision.revisionName,
        isOfficial: revision.official,
        closure: revisionClosure,
        week: revision.week.toString(),
        revisionType: revision.revisionTypeName,
        year,
      },
      selected: {
        ...formState.selected,
        revisionId: revision.revisionId,
        fromRevision: revision.revisionId,
        opCoId: revision.opCoId,
        revisionType: revision.revisionType,
      },
    });
  };

  return (
    <div className={container()}>
      <HeroSection onClickCreateRevision={onClickCreateRevision} />

      <SearchRevision
        searchValue={searchParams.searchText || ''}
        setSearchValue={handleSearchText}
        debouncedRequest={debouncedRequest}
        items={items}
      />

      <div className={filtersContainer()}>
        <RevisionFilters onSubmitFilters={setSearchParams} opcosList={opCoItems} />

        <DownloadButton
          path={REVISIONS.INDEX}
          searchText={searchParams.searchText || ''}
          filename="Revisions"
          filters={activeFilters}
        />
      </div>

      <Table
        data={items}
        columns={tableHeaders({ onEditRevision, onDeleteRevision })}
        pagination={pagination}
        loading={isFetching}
        orderHeaders={orderHeaders}
        error={error}
        onPaginationChange={setSearchParams}
        className={table()}
        onOrder={onOrder}
      />

      <RevisionModal
        open={openModal}
        setOpen={setOpenModal}
        formState={formState}
        invalidate={refetch}
        onSelectAnotherRevision={onSelectAnotherRevision}
      />
    </div>
  );
}

export default Home;
