import type { HTMLAttributes, ReactNode } from 'react';

export interface RevisionSummaryCardProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  description: string;
  action?: ReactNode;
  selected?: boolean;
  listItems?: { id: string; name: string }[];
  onClickItem?: (item: { id: string; name: string }) => void;
  actionHref: string;
  onViewSection?: () => void;
}
