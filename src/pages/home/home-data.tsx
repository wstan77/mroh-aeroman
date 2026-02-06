import dayjs from 'dayjs';
import { t } from 'i18next';
import { HiOutlineDotsVertical } from 'react-icons/hi';
import { LuFile } from 'react-icons/lu';

import { Popover } from 'components';
import FORMATS from 'constants/formats';

import { RevisionActions } from './components';
import HomeStyles from './home-styles';

import type { ColumnDef } from '@tanstack/react-table';
import type { Revision } from 'types';

const { iconFile, revisionTitle, icon, dots } = HomeStyles();

interface Props {
  onEditRevision: (revisionId: string) => void;
  onDeleteRevision: (revisionId: string, onSuccessCallback: () => void) => void;
}

export function tableHeaders({ onEditRevision, onDeleteRevision }: Props): ColumnDef<Revision>[] {
  return [
    {
      id: 'revisionCode',
      header: t('pages.home.table-header-revision-number'),
      accessorFn: (row) => row.revisionCode,
      size: 200,
      cell: ({ row }) => {
        const { revisionCode } = row.original || {};

        return (
          <>
            <span className={iconFile()}>
              <LuFile className={icon()} />
            </span>

            <strong className={revisionTitle()}>{revisionCode}</strong>
          </>
        );
      },
    },
    {
      id: 'week',
      header: t('pages.home.table-header-week-number'),
      accessorFn: (row) => row.week,
      size: 180,
    },
    {
      id: 'revisionName',
      header: t('pages.home.table-header-revision-name'),

      accessorFn: (row) => row.revisionName,
    },
    {
      id: 'revisionType',
      header: t('pages.home.table-header-revision-type-of'),

      accessorFn: (row) => row.revisionTypeName,
    },
    {
      id: 'isOfficial',
      header: t('pages.home.table-header-official-revision'),
      size: 120,
      accessorFn: (row) => (row.official ? t('texts.yes') : t('texts.no')),
    },
    {
      id: 'fromRevision',
      header: t('pages.home.table-header-from-revision'),

      accessorFn: (row) => row.fromRevisionName,
    },
    {
      id: 'creationDate',
      header: t('pages.home.table-header-creation-date'),
      size: 170,
      accessorFn: (row) => (row.dateUploaded ? dayjs(row.dateUploaded).format(FORMATS.DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH) : ''),
    },
    {
      id: 'createdByName',
      header: t('pages.home.table-header-created-by'),
      accessorFn: (row) => row.createdByName,
    },
    {
      id: 'lastUpdated',
      header: t('pages.home.table-header-last-updated'),
      size: 160,
      accessorFn: (row) => (row.lastUpdated ? dayjs(row.lastUpdated).format(FORMATS.DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH) : ''),
    },
    {
      id: 'actions',
      header: t('pages.home.table-header-actions'),
      cell: (cell) => {
        const { original } = cell.row;

        return (
          <Popover
            variant="table-actions-trigger"
            position="bottom-end"
            offset={{ crossAxis: -15, mainAxis: 5 }}
            content={
              <RevisionActions revision={original} onEditRevision={onEditRevision} onDeleteRevision={onDeleteRevision} />
            }>
            <HiOutlineDotsVertical className={dots()} />
          </Popover>
        );
      },
    },
  ];
}
