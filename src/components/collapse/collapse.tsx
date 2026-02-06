import { useState } from 'react';

import { Box, Collapse as MantineCollapse } from '@mantine/core';
import { LuChevronDown, LuChevronUp } from 'react-icons/lu';

import Button from 'components/button';

import CollapseStyle from './collapse-style';

import type { ButtonProps } from 'components/button';
import type { VariantProps } from 'utils';

type SlotStyles = {
  container?: string;
  triggersContainer?: string;
  collapseContainer?: string;
  triggersContainerRounded?: string;
  button?: string;
};

type CollapseProps = Omit<ButtonProps, 'className' | 'variant'> & {
  icon?: React.ReactNode;
  collapsedSection: React.ReactNode;
  slotsStyle?: SlotStyles;
  collapsed?: boolean;
  active?: boolean;
  defaultOpen?: boolean;
} & VariantProps<typeof CollapseStyle>;

function Component(props: CollapseProps) {
  const {
    children,
    icon,
    variant,
    collapsedSection,
    slotsStyle,
    onClick,
    collapsed,
    active,
    defaultOpen = false,
    ...rest
  } = props;
  const [opened, setOpened] = useState(defaultOpen);

  const { container, triggersContainer, collapseContainer, button } = CollapseStyle({ variant });

  const toggle = () => {
    setOpened((prev) => !prev);
  };

  return (
    <Box
      className={container({
        className: slotsStyle?.container,
        collapsed,
      })}
      aria-label="collapse-container"
      data-open={opened}
      data-active={active}>
      <div
        className={triggersContainer({
          className: slotsStyle?.triggersContainer,
          collapsed,
        })}
        data-open={opened}
        data-active={active}>
        <Button
          variant="collapse"
          onClick={onClick || toggle}
          startAdornment={icon}
          className={button({ collapsed })}
          data-active={active}
          {...rest}>
          {children}
        </Button>

        {!collapsed && (
          <Button
            type="button"
            onClick={toggle}
            variant="collapse"
            aria-label="collapse-trigger"
            className="maxnavbarsize:hidden">
            {opened ? <LuChevronUp size={24} /> : <LuChevronDown size={24} />}
          </Button>
        )}
      </div>

      <MantineCollapse
        in={opened}
        className={collapseContainer({ className: slotsStyle?.collapseContainer })}
        aria-label="collapse-section">
        {collapsedSection}
      </MantineCollapse>
    </Box>
  );
}

const Collapse = Component;

export default Collapse;
