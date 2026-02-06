import type NotificationCollapseStyles from './notification-collapse-styles';
import type { VariantProps } from 'utils';

export type NotificationCollapseProps = VariantProps<typeof NotificationCollapseStyles> & {
  title: string;
  download?: boolean;
  subtitle?: string;
  children?: React.ReactNode;
  onClickView?: () => void;
};
