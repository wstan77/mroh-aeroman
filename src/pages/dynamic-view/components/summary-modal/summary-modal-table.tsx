/* eslint-disable style/operator-linebreak */
import { summaryModalHeaders } from './summary-modal-data';
import { SummaryTableStyles } from './summary-modal-styles';

import type { SummaryTableProps } from './summary-modal-types';

const { table, cell } = SummaryTableStyles();

function SummaryTable(props: SummaryTableProps) {
  const { items } = props;

  const transform =
    items?.map((column) => {
      return summaryModalHeaders.map((header) => {
        return {
          key: header.key,
          value: column[header.key as keyof typeof column],
          width: header.width,
        };
      });
    }) ?? [];

  const data = [summaryModalHeaders, ...transform];

  return (
    <div className={table()}>
      {data.map((row, index) => {
        const colIndex = `col-${index}`;
        const firstValue = String(row[0].value);
        const isFirstCol = index === 0;

        const isEndYear = firstValue.includes('Dec');
        const isTotal = firstValue.includes('Total');
        const nextIsTotal = String(data[index + 1]?.[0]?.value).includes('Total');

        return (
          <div key={colIndex} style={{ minWidth: isFirstCol ? '196px' : '72px' }}>
            {row.map(({ value, key }, index) => {
              const rowIndex = `row-${index}`;
              const isFirstRow = index === 0;

              const boldRow = ['blHsPerDayAirfBackS', 'maximumCapacity', 'subtotalAirfBackS', 'totalBLHs'].includes(key);

              return (
                <div key={rowIndex} className={cell({ boldRow, isFirstRow, isFirstCol, isEndYear, isTotal, nextIsTotal })}>
                  {value}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export default SummaryTable;
