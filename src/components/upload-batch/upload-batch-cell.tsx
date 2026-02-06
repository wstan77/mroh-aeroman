import { LuAlertCircle } from 'react-icons/lu';

import Tooltip from 'components/tooltip/tooltip';
import { isEmpty } from 'utils';

import { UploadBatchCellStyles } from './upload-batch-styles';

import type { CellContext } from '@tanstack/react-table';
import type { ZodIssue } from 'zod';

const { container, icon, text } = UploadBatchCellStyles();

type UploadBatchCellProps<TData> = CellContext<TData, unknown>;

function UploadBatchCell<TData>(
  props: UploadBatchCellProps<
    TData & {
      issues: ZodIssue[];
      rowNum: number;
    }
  >,
) {
  const { row, getValue, column } = props;

  const value = String(getValue());
  const { id } = column.columnDef;
  const { issues } = row.original;

  const error = issues.find((issue) => issue.path?.[0] === id);

  return (
    <div className={container()}>
      {error ? (
        <Tooltip
          label={error.message}
          variant="error"
          position="bottom-start"
          withArrow
          arrowPosition="side"
          arrowOffset={10}
          zIndex={351}
          arrowSize={6}>
          <div className="shrink-0">
            <LuAlertCircle className={icon()} />
          </div>
        </Tooltip>
      ) : undefined}

      <span data-error={Boolean(error)} className={text()}>
        {isEmpty(value) || value === 'undefined' ? '' : value}
      </span>
    </div>
  );
}

export default UploadBatchCell;
