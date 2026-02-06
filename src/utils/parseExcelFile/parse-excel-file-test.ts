import { utils, write } from 'xlsx';
import zod from 'zod';

import parseExcelFile from './parse-excel-file';

type CreateExcelFileProps = {
  extraRows?: (string | number)[][];
};

function createExcelFile(props?: CreateExcelFileProps) {
  const { extraRows = [] } = props || {};

  const workbook = utils.book_new();

  const templateSheet = utils.aoa_to_sheet([['Header1'], ['Row1'], ['Row2'], ...extraRows]);

  utils.book_append_sheet(workbook, templateSheet, 'Test');

  const arrayBuffer = write(workbook, { type: 'buffer' });
  const blob = new Blob([arrayBuffer], { type: 'application/octet-stream' });

  return new File([blob], 'test.xlsx', {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

const schema = zod.object({
  Header1: zod.string(),
});

const schemaInput = zod.object({
  Header1: zod.number(),
});

describe('utils/parseExcelFile', () => {
  it('should parse the excel file and return the correct result', async () => {
    const file = createExcelFile();

    const { sheets } = await parseExcelFile({ file, sheets: [{ schema }] });

    expect(sheets[0].data).toHaveLength(2);

    expect(sheets[0].data).toEqual([
      { Header1: 'Row1', __rowNum__: 1 },
      { Header1: 'Row2', __rowNum__: 2 },
    ]);

    expect(sheets[0].rows).toHaveLength(2);
    expect(sheets[0].rowsWithIssues).toHaveLength(0);
  });

  it('should parse the excel file and return the failed data', async () => {
    const file = createExcelFile({ extraRows: [[3], [4], [5]] });

    const { sheetsWithIssues } = await parseExcelFile({ file, sheets: [{ schema: schemaInput }] });

    expect(sheetsWithIssues[0].rowsWithIssues).toHaveLength(5);
    expect(sheetsWithIssues[0].hasError).toBeTruthy();
    expect(sheetsWithIssues[0].issuesCount).toBe(5);
  });

  it('should parse the excel file and return empty data by not found sheet', async () => {
    const file = createExcelFile({ extraRows: [[3], [4], [5]] });

    const { sheets } = await parseExcelFile({ file, sheets: [{ schema, name: 'Test-Error' }] });

    expect(sheets[0].data).toHaveLength(0);
  });

  it('should parse the excel file and return exceeds max rows error', async () => {
    const file = createExcelFile({ extraRows: [[3], [4], [5]] });

    const { sheets } = await parseExcelFile({ file, sheets: [{ schema, maxRows: 2 }] });

    expect(sheets[0].exceedsMaxRows).toBeTruthy();
  });
});
