import { useTranslation } from 'react-i18next';
import { IoMdCloseCircleOutline } from 'react-icons/io';
import { LuFileX2 } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';

import { Button } from 'components';
import { useLockBackButton, useModal } from 'hooks';
import { useCopyToClipboard } from 'hooks/use-copy-text';

import type { Revision } from 'types';

type RevisionActionsProps = {
  revision: Revision;
  onEditRevision: (id: string) => void;
  onDeleteRevision: (id: string, onSuccessCallback: () => void) => void;
};

function RevisionActions(props: RevisionActionsProps) {
  const { revision, onEditRevision, onDeleteRevision } = props;
  const { modal, isOpen } = useModal();
  const { copyTextToClipboard } = useCopyToClipboard();

  useLockBackButton(isOpen);

  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleOk = (onSuccessCallback: () => void) => {
    if (revision.isOfficialName === 'Yes') {
      onSuccessCallback();

      return;
    }

    onDeleteRevision(revision.revisionId, onSuccessCallback);
  };

  const onRevisionDelete = (revision: Revision) => {
    modal({
      logo:
        revision.isOfficialName === 'Yes' ? (
          <IoMdCloseCircleOutline className="size-12 text-cardinal-700" />
        ) : (
          <LuFileX2 className="size-12 text-cardinal-700" />
        ),
      title:
        revision.isOfficialName === 'Yes' ? 'Unable to delete this revision' : 'Are you sure you want to delete this revision?',
      content:
        revision.isOfficialName === 'Yes'
          ? 'This revision is an official revision'
          : 'Deleting this file will erase it permanently.',
      okButtonContent: revision.isOfficialName === 'Yes' ? t('pages.parameters.retry') : t('pages.parameters.yes-delete-it'),
      onOk: ({ onSuccessCallback }) => {
        handleOk(onSuccessCallback);
      },
      onCancel: () => undefined,
    });
  };

  const onGoToRevision = () => {
    navigate(`/revision/${revision.revisionId}`);
  };

  return (
    <div className="flex flex-col items-start">
      <Button variant="menu-action" onClick={() => copyTextToClipboard(revision.revisionName)}>
        {t('pages.home.table-action-copy-revision-name')}
      </Button>

      <Button variant="menu-action" onClick={() => onEditRevision(revision.revisionId)}>
        {t('pages.home.table-action-edit-revision')}
      </Button>

      <Button variant="menu-action" onClick={onGoToRevision} data-last>
        {t('pages.home.table-action-go-to-revision')}
      </Button>

      <Button variant="menu-action" onClick={() => onRevisionDelete(revision)}>
        {t('pages.home.table-action-delete-revision')}
      </Button>
    </div>
  );
}

export default RevisionActions;
