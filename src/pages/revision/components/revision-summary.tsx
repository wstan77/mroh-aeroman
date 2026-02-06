import { useState } from 'react';

import { LuCopy, LuFileEdit } from 'react-icons/lu';

import { REVISIONS } from 'constants/endpoints';
import OPCOIMAGES from 'constants/opco-images';
import { useReactQuery } from 'hooks';
import useCopyToClipboard from 'hooks/use-copy-text';
import RevisionModal from 'pages/home/components/revision-modal';
import { initialRevisionFormState } from 'pages/home/components/revision-modal/revision-modal-data';
import { revisionsStore } from 'store';

import RevisionSummaryStyles from './revision-summary-styles';

import type { RevisionFormState } from 'pages/home/components/revision-modal/revision-modal-types';
import type { Revision, RevisionGet } from 'types';

const {
  banner,
  middleContainer,
  bannerTitle,
  bannerSubtitle,
  copyOption,
  editOption,
  lastContainer,
  containerContent,
  innerContainer,
  iconContainer,
} = RevisionSummaryStyles();

function RevisionSummary() {
  const [open, setOpen] = useState(false);
  const [formState, setFormState] = useState<RevisionFormState>(initialRevisionFormState);
  const { copyTextToClipboard } = useCopyToClipboard();

  const onEditRevision = () => {
    setFormState({ ...formState, isNew: false });

    setOpen(true);
  };

  const { selectedRevision, opcoImage, revisionCode, selectedRevisionId } = revisionsStore.getState();

  const copyValues = [selectedRevision, revisionCode];

  const { refetch } = useReactQuery<RevisionGet>({
    url: REVISIONS.BY_ID.INDEX(selectedRevisionId || ''),
    searchParams: { page: 1 },
    queryKey: ['revision', selectedRevisionId],
    onSuccess: (response) => {
      const revision = response.data as RevisionGet;
      const year = new Date(revision.year, 0, 1);

      setFormState({
        isNew: false,
        selected: revision as unknown as Revision,
        values: {
          isNew: false,
          closure: new Date(revision.closure),
          comment: revision.comment,
          isOfficial: revision.isOfficial,
          fromRevision: revision.fromRevision || '',
          year,
          week: revision.week.toString(),
          revisionName: revision.revisionName,
          opCo: revision.opCoId,
          revisionType: revision.revisionType,
          typeOfCopy: '',
          copyEndDate: null,
          copyStartDate: null,
          creationMethod: '',
        },
      });
    },
  });

  return (
    <>
      <div className={banner()}>
        <div className={innerContainer()}>
          <img
            height={59}
            width={139}
            src={
              OPCOIMAGES[
                (opcoImage && Object.prototype.hasOwnProperty.call(OPCOIMAGES, opcoImage)
                  ? opcoImage
                  : 'default') as keyof typeof OPCOIMAGES
              ]
            }
            alt="Opco"
          />
        </div>

        <div className={middleContainer()}>
          <div className={containerContent()}>
            <span className={bannerTitle()} style={{ width: 250 }}>
              {selectedRevision}
            </span>

            <span className={bannerSubtitle()}>
              Revision Code:
              {revisionCode}
            </span>
          </div>
        </div>

        <div className={lastContainer()}>
          <div className={iconContainer()}>
            <button
              className={copyOption()}
              onClick={() => copyTextToClipboard(copyValues.filter(Boolean).join(' - '))}
              type="button">
              <LuCopy />
            </button>

            <button className={editOption()} type="button" onClick={onEditRevision}>
              <LuFileEdit />
            </button>
          </div>
        </div>
      </div>

      <RevisionModal open={open} setOpen={setOpen} formState={formState} invalidate={() => refetch()} />
    </>
  );
}

export default RevisionSummary;
