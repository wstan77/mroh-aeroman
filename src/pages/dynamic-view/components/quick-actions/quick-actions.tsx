import { t } from 'i18next';
import { BsArrowsFullscreen } from 'react-icons/bs';
import { MdCloseFullscreen } from 'react-icons/md';

import { RedoArrow, UndoArrow } from 'assets/icons';
import { Button, Tooltip } from 'components';
import { menuStore } from 'store';

import QuickActionsStyles from './quick-actions-styles';

const { quickActionsButtons, quickActionsContainer, quickActionsButton, quickActionsTitle } = QuickActionsStyles();

type QuickActionsProps = {
  setFullScreenActive: React.Dispatch<React.SetStateAction<boolean>>;
  fullScreenActive: boolean;
  redoAvailable: boolean;
  undoAvailable: boolean;
  redoEvent: () => void;
  undoEvent: () => void;
  undoIsLoading: boolean;
  redoIsLoading: boolean;
};

function QuickActions({
  setFullScreenActive,
  fullScreenActive,
  redoAvailable,
  undoAvailable,
  redoEvent,
  undoEvent,
  undoIsLoading,
  redoIsLoading,
}: QuickActionsProps) {
  const { setShouldHideMenu } = menuStore();

  // This function toggles the full-screen mode
  // It updates both the local state and the Zustand store
  const setActiveFullScreen = () => {
    setFullScreenActive((prev) => {
      const next = !prev;

      setShouldHideMenu(next);

      return next;
    });
  };

  return (
    <div className={quickActionsContainer()}>
      <h3 className={quickActionsTitle()}>{t('pages.dynamic-view.quick-actions.title')}</h3>

      <div className={quickActionsButtons()}>
        <Tooltip label={t('pages.dynamic-view.quick-actions.buttons.tooltips.undo')} position="bottom">
          <Button
            variant="no-style"
            className={quickActionsButton()}
            size="extraSmall"
            disabled={!undoAvailable || undoIsLoading}
            onClick={undoEvent}>
            <UndoArrow />
          </Button>
        </Tooltip>

        <Tooltip label={t('pages.dynamic-view.quick-actions.buttons.tooltips.redo')} position="bottom">
          <Button
            variant="no-style"
            className={quickActionsButton()}
            size="extraSmall"
            disabled={!redoAvailable || redoIsLoading}
            onClick={redoEvent}>
            <RedoArrow />
          </Button>
        </Tooltip>

        <Tooltip
          label={
            !fullScreenActive
              ? t('pages.dynamic-view.quick-actions.buttons.tooltips.full-screen')
              : t('pages.dynamic-view.quick-actions.buttons.tooltips.reset-full-screen')
          }
          position="bottom">
          <Button variant="no-style" className={quickActionsButton()} size="extraSmall" onClick={setActiveFullScreen}>
            {!fullScreenActive ? <BsArrowsFullscreen size={18} /> : <MdCloseFullscreen size={18} />}
          </Button>
        </Tooltip>
      </div>
    </div>
  );
}

export default QuickActions;
