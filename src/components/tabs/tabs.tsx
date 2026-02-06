import { useEffect, useState } from 'react';

import { Tabs as MantineTabs } from '@mantine/core';

import styles from './tabs-styles';

import type { TabProps } from './tabs-types';

const defaultDisableTabs: string[] = [];

function Tabs(props: TabProps) {
  const {
    defaultValue,
    tabs,
    variant,
    modal,
    report,
    onChange,
    grow = false,
    disableTabs = defaultDisableTabs,
    tabButtonCustomClass,
    contentCustomClassName,
    ...rest
  } = props;
  const [activeTab, setActiveTab] = useState<string | null>(defaultValue);

  const { list, tabButton, tabContent } = styles({ variant, modal, report });

  const onTabChange = (tab: string | null) => {
    setActiveTab(tab);
    onChange?.(tab);
  };

  useEffect(() => {
    setActiveTab(defaultValue);
  }, [defaultValue]);

  return (
    <MantineTabs
      variant={variant}
      value={activeTab}
      onChange={onTabChange}
      keepMounted={false}
      {...rest}
      classNames={{ list: list(), tab: tabButton(), ...rest.classNames }}>
      <MantineTabs.List grow={grow}>
        {tabs.map((tab) => {
          const isDisabled = disableTabs.includes(tab.id);

          return (
            <MantineTabs.Tab
              key={tab.id}
              value={tab.id}
              className={tabButtonCustomClass || tabButton()}
              data-active={activeTab === tab.id}
              disabled={isDisabled}>
              {tab.title}
            </MantineTabs.Tab>
          );
        })}
      </MantineTabs.List>

      {tabs.map((tab) =>
        tab.content ? (
          <MantineTabs.Panel key={tab.id} value={tab.id} className={contentCustomClassName || tabContent()}>
            {tab.content}
          </MantineTabs.Panel>
        ) : undefined,
      )}
    </MantineTabs>
  );
}

export default Tabs;
