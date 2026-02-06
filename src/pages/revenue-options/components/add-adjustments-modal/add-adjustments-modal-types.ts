import type { UseState } from 'types';

export type AddAdjustmentsModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  revisionId: string;
};
