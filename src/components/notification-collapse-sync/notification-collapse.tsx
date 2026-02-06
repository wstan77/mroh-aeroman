import { useState } from 'react';

import { Box, Collapse, Flex, Group } from '@mantine/core';
import { LuChevronDown, LuChevronUp } from 'react-icons/lu';

import Button from 'components/button';

import NotificationCollapseStyles from './notification-collapse-styles';

import type { NotificationCollapseProps } from './notification-collapse-types';

function NotificationCollapse(props: NotificationCollapseProps) {
  const { title, subtitle, children, variant, open: defaultOpen = false, date } = props;
  const [open, setOpen] = useState<boolean>(defaultOpen);
  const {
    status,
    container,
    button,
    descriptionContainer,
    childrenContainer,
    boxContainer,
    date: dateStyle,
    title: titleStyle,
    subtitle: subtitleStyle,
  } = NotificationCollapseStyles({ variant, open });
  const isInProgress = variant === 'inProgress';

  const toggleOpen = () => {
    if (isInProgress) {
      return;
    }

    setOpen(!open);
  };

  return (
    <Box className={container()}>
      <Button variant="collapse" className={button()} onClick={toggleOpen}>
        <Group className={boxContainer({ variant })}>
          <Box className={status()} />

          <Flex direction="column" align="flex-start" flex={1} className={descriptionContainer()}>
            <h2 className={titleStyle()}>{title}</h2>

            {isInProgress ? <h4>In progress</h4> : <h2 className={dateStyle()}>{date}</h2>}

            {!isInProgress && <h4 className={subtitleStyle()}>{subtitle}</h4>}
          </Flex>

          {isInProgress ? null : (
            <Box>{open ? <LuChevronUp size={24} color="#000000" /> : <LuChevronDown size={24} color="#000000" />}</Box>
          )}
        </Group>
      </Button>

      <Collapse in={open}>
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
