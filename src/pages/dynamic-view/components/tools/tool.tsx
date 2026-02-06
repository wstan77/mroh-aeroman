import { FaRegClock } from 'react-icons/fa6';
import { IoMdSync } from 'react-icons/io';
import { VscScreenFull } from 'react-icons/vsc';

import { Button } from 'components';

import VisualizationAndLayoutSectionStyles from '../visualization-and-layout-section/visualization-and-layout-section-styles';

const { button, buttonsContainer, container, title } = VisualizationAndLayoutSectionStyles();

interface ToolsProps {
  blhsMonthlySummary: () => void;
  captureAndDownloadCanvas: () => void;
  openSyncModal: (value: boolean) => void;
}

function Tools({ captureAndDownloadCanvas, openSyncModal, blhsMonthlySummary }: ToolsProps) {
  return (
    <div className={container()}>
      <h3 className={title()}>Tools</h3>

      <div className={buttonsContainer()}>
        <Button
          variant="no-style"
          className={button()}
          startAdornment={<IoMdSync />}
          onClick={() => openSyncModal(true)}
          size="small">
          <span className="min-w-0 flex-1 truncate"> Sync</span>
        </Button>

        <Button
          variant="no-style"
          className={button()}
          startAdornment={<VscScreenFull />}
          onClick={captureAndDownloadCanvas}
          size="small">
          <span className="min-w-0 flex-1 truncate">HMS Layout</span>
        </Button>

        <Button
          variant="no-style"
          className={button()}
          startAdornment={<FaRegClock />}
          size="small"
          onClick={blhsMonthlySummary}>
          <span className="min-w-0 flex-1 truncate"> BLHs Monthly Summary</span>
        </Button>
      </div>
    </div>
  );
}

export default Tools;
