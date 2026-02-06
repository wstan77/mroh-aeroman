import { useTranslation } from 'react-i18next';

import { Modal, Table } from 'components';

import { FlagsColumns, NonLinearDistributionColumns, status, workOrderColumns } from './events-syncronization-data';

import type { Flags, NonLinerDistribution, WorkOrder } from './events-syncronization-types';
import type { ColumnDef } from '@tanstack/react-table';
import type { UseState } from 'types';

type ErrorSyncProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  data: WorkOrder[] | Flags[] | NonLinerDistribution[];
  errorType: 'workOrder' | 'flags' | 'linear' | null;
};

function ErrorSyncModal({ open, setOpen, data, errorType }: ErrorSyncProps) {
  const { t } = useTranslation();

  const columns = {
    workOrder: workOrderColumns,
    flags: FlagsColumns,
    linear: NonLinearDistributionColumns,
  };

  const selectedColumns: ColumnDef<Flags | WorkOrder | NonLinerDistribution>[] = errorType
    ? [status, ...(columns[errorType] as ColumnDef<Flags | WorkOrder | NonLinerDistribution>[])]
    : [];
  const onClosed = () => {
    setOpen(false);
  };

  return (
    <Modal
      shouldReRender
      variant="window"
      title={t('pages.dynamic-view.events-synchronization.error-sync')}
      open={open}
      setOpen={setOpen}
      onCancel={onClosed}
      onClose={onClosed}
      okButtonContent={t('pages.dynamic-view.events-synchronization.sync')}>
      <Table columns={selectedColumns} data={data} variant="inModalSync" />
    </Modal>
  );
}

export default ErrorSyncModal;
