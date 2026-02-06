import type TabStyles from './tabs-styles';
import type { TabsProps as MantineTabsProps } from '@mantine/core';
import type { VariantProps } from 'tailwind-variants';

export type TabProps = Omit<MantineTabsProps, 'value'> &
  VariantProps<typeof TabStyles> & {
    defaultValue: string;
    tabs: { id: string; title: string; content?: React.ReactNode }[];
    disableTabs?: string[];
    grow?: boolean;
    tabButtonCustomClass?: string;
    contentCustomClassName?: string;
  };
