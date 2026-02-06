import { useState } from 'react';

import { Popover } from '@mantine/core';
import { t } from 'i18next';
import { FaPlus } from 'react-icons/fa6';
import { IoDocumentOutline } from 'react-icons/io5';
import { LuFileX2 } from 'react-icons/lu';

import { Button } from 'components';

import FloatingButtonStyles from './floating-button-styles';

import type { FloatingButtonProps } from './floating-button-types';
import type { FloatingAxesOffsets } from '@mantine/core';

const { mainButton, childButton, mainDropdown, childDropdown } = FloatingButtonStyles();

function FloatingButton(props: FloatingButtonProps) {
  const { onClickAddNewEvent, setOpenBlockRestrictionModal } = props;

  const [opened, setOpened] = useState(false);
  const popoverOffset: FloatingAxesOffsets = { mainAxis: 20, crossAxis: 0 };

  const handleOpenBlockRestrictionModal = () => {
    setOpenBlockRestrictionModal(true);
    setOpened((prev) => !prev);
  };

  return (
    <Popover position="top" opened={opened}>
      <Popover.Target>
        <Button className={mainButton()} onClick={() => setOpened(!opened)}>
          <FaPlus size={24} />
        </Button>
      </Popover.Target>

      <Popover.Dropdown bg="transparent" bd={0}>
        <div className={mainDropdown()}>
          <Popover width={220} opened position="left-start" offset={popoverOffset}>
            <Popover.Target>
              <Button className={childButton()} onClick={handleOpenBlockRestrictionModal}>
                <LuFileX2 />
              </Button>
            </Popover.Target>

            <Popover.Dropdown className={childDropdown()}>
              <span>{t('pages.dynamic-view.floating-button.options.add-new-block-restriction')}</span>
            </Popover.Dropdown>
          </Popover>

          <Popover width={220} opened position="left-start" offset={popoverOffset}>
            <Popover.Target>
              <Button
                className={childButton()}
                onClick={() => {
                  setOpened(false);

                  onClickAddNewEvent();
                }}>
                <IoDocumentOutline />
              </Button>
            </Popover.Target>

            <Popover.Dropdown className={childDropdown()}>
              <span>{t('pages.dynamic-view.floating-button.options.add-new-revision-event')}</span>
            </Popover.Dropdown>
          </Popover>
        </div>
      </Popover.Dropdown>
    </Popover>
  );
}

export default FloatingButton;
