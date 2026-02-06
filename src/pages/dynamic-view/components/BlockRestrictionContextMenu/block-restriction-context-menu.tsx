import type { Dispatch, SetStateAction } from 'react';

import { useTranslation } from 'react-i18next';
import { FaEdit, FaTrash } from 'react-icons/fa';
import { LuFileX2 } from 'react-icons/lu';

import { useLockBackButton, useModal } from 'hooks';

import ContextMenuStyles from '../contextMenu/context-menu-styles';

interface ContextMenuProps {
  position: { x: number; y: number };
  zone: {
    blockRestrictionId: string;
    initialDate: Date;
    endDate: Date;
    lineId: string;
    description: string;
    lineName: string;
  };
  setRestrictionMenu: Dispatch<
    SetStateAction<{
      x: number;
      y: number;
      data: {
        blockRestrictionId: string;
        initialDate: Date;
        endDate: Date;
        lineId: string;
        description: string;
        lineName: string;
      };
    } | null>
  >;
  editBlockRestriction: () => void;
  handleDeleteBlockRestriction: (id: string, lineName: string, onSuccessCallback: () => void) => void;
}

function BlockRestrictionContextMenu({
  position,
  zone,
  setRestrictionMenu,
  editBlockRestriction,
  handleDeleteBlockRestriction,
}: ContextMenuProps) {
  const { containerBlock, option } = ContextMenuStyles();

  const { t } = useTranslation();
  const { modal, isOpen } = useModal();

  useLockBackButton(isOpen);

  const onDeleteClick = () => {
    modal({
      logo: <LuFileX2 className="size-14 text-cardinal-700" />,
      title: t('pages.dynamic-view.block-restriction.delete-confirmation'),

      okButtonContent: t('pages.parameters.yes-delete-it'),
      onCancel: () => undefined,
      onOk: ({ onSuccessCallback }) =>
        handleDeleteBlockRestriction?.(zone.blockRestrictionId, zone.lineName, onSuccessCallback),
    });
  };

  return (
    <div className={containerBlock()} style={{ top: position.y + 60, left: position.x }}>
      <button
        className={option()}
        type="button"
        onClick={() => {
          editBlockRestriction();
          setRestrictionMenu(null);
        }}>
        <FaEdit />

        {t('utils.common.edit')}
      </button>

      <button
        className={option()}
        type="button"
        onClick={() => {
          onDeleteClick();
        }}>
        <FaTrash />

        {t('utils.common.delete')}
      </button>
    </div>
  );
}

export default BlockRestrictionContextMenu;
