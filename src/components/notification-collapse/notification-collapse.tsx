import { useState } from 'react';

import { Box, Collapse, Flex, Group } from '@mantine/core';
import { t } from 'i18next';
import { LuChevronDown, LuChevronUp } from 'react-icons/lu';

import Button from 'components/button';

import NotificationCollapseStyles from './notification-collapse-styles';

import type { NotificationCollapseProps } from './notification-collapse-types';

function NotificationCollapse(props: NotificationCollapseProps) {
  const { title, subtitle, children, download, variant, open: defaultOpen = false, onClickView } = props;
  const [open, setOpen] = useState<boolean>(defaultOpen);
  const {
    status,
    container,
    button,
    descriptionContainer,
    childrenContainer,
    viewButton,
    title: titleStyle,
    subtitle: subtitleStyle,
  } = NotificationCollapseStyles({ variant, open });
  const isSuccess = variant === 'success';
  const isInProgress = variant === 'inProgress';

  const toggleOpen = () => {
    if (isSuccess || isInProgress) {
      return;
    }

    setOpen(!open);
  };

  let rightContent = null;

  if (download && isSuccess) {
    rightContent = (
      <Button variant="no-style" className={viewButton()} onClick={onClickView}>
        {t('utils.common.download')}
      </Button>
    );
  } else if (!download) {
    if (isSuccess || isInProgress) {
      rightContent = (
        <Button variant="no-style" className={viewButton()} onClick={onClickView}>
          {t('utils.common.view')}
        </Button>
      );
    } else {
      rightContent = <Box>{open ? <LuChevronUp size={24} /> : <LuChevronDown size={24} />}</Box>;
    }
  }

  return (
    <Box className={container()}>
      <Button variant="collapse" className={button()} onClick={toggleOpen}>
        <Group className="flex-1 gap-2 [&_div:has(>svg)]:mr-4">
          <Box className={status()} />

          <Flex direction="column" align="flex-start" flex={1} className={descriptionContainer()}>
            <h2 className={titleStyle()}>{title}</h2>

            <h4 className={subtitleStyle()}>{subtitle}</h4>
          </Flex>

          {rightContent}
        </Group>
      </Button>

      <Collapse in={open && !download}>
        <Group>
          <Flex direction="column" className={childrenContainer()}>
            {children}
          </Flex>
        </Group>
      </Collapse>
    </Box>
  );
}

export default NotificationCollapse;
