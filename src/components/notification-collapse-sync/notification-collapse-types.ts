import type NotificationCollapseStyles from './notification-collapse-styles';
import type { VariantProps } from 'utils';

export type NotificationCollapseProps = VariantProps<typeof NotificationCollapseStyles> & {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  sync?: boolean;
  date?: string;
  onClickView?: () => void;
};
