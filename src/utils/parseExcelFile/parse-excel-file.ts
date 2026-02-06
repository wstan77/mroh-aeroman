import { read, utils } from 'xlsx';

import type { ParseExcelFileProps, ParseExcelFileRow, ParseExcelFileSheet, RowObject } from './parse-excel-file-types';

/**
 * Parses an Excel file and returns the data in the json format.
 * The data is validated against the schema provided.
 *
 * @template T - The type of data to parse from the Excel file.
 * @param {ParseExcelFileProps<T>} props - The properties for parsing the Excel file.
 * @param {File} props.file - The Excel file to parse.
 * @param {ParseExcelFilePropsSheet<T>[]} props.sheets - The sheets to parse from the Excel file.
 * @requires xlsx - The library to parse the Excel file.
 * @requires zod - The library to validate the data against the schema.
 */
async function parseExcelFile<T>(props: ParseExcelFileProps<T>) {
  const { file, sheets, ...options } = props;

  const newSheets: ParseExcelFileSheet<T>[] = [];
  const fileBuffer = await file.arrayBuffer();
  const workbook = read(fileBuffer, { ...options, cellDates: true });
  const sheetsLength = sheets?.length ?? 0;

  for (let sheetIndex = 0; sheetIndex < sheetsLength; sheetIndex += 1) {
    const sheet = sheets[sheetIndex];
    const { index, maxRows, name, schema } = sheet;

    const sheetName = name || workbook.SheetNames?.[index ?? sheetIndex];
    const sheetObject = workbook.Sheets?.[sheetName] || {};

    type CellValue = string | number | boolean | Date;

    const rawRows: CellValue[][] = utils.sheet_to_json(sheetObject, {
      header: 1,
      raw: false,
      UTC: true,
    });
    const headers = rawRows[0] as string[];
    const validRows: RowObject[] = [];

    let emptyStreak = 0;

    let tempEmptyRows: RowObject[] = [];

    for (let i = 1; i < rawRows.length; i++) {
      const row = rawRows[i];
      const isEmptyRow = !row || row.every((cell) => cell === null || cell === undefined || cell === '');

      if (isEmptyRow) {
        emptyStreak += 1;

        const emptyRow = Object.fromEntries([...headers.map((header) => [header, '']), ['__rowNum__', i]]) as Record<
          string,
          string | number | boolean | Date
        >;

        tempEmptyRows.push(emptyRow);

        if (emptyStreak >= 3) {
          break;
        }

        continue;
      }

      if (tempEmptyRows.length > 0) {
        validRows.push(...tempEmptyRows);
        tempEmptyRows = [];
      }

      emptyStreak = 0;

      const rowObject: RowObject = {};

      for (let j = 0; j < headers.length; j++) {
        rowObject[headers[j]] = row?.[j] !== undefined ? row[j] : '';
      }

      rowObject.__rowNum__ = i;

      validRows.push(rowObject);
    }

    const rows: ParseExcelFileRow<T>[] = [];
    const sheetLength = validRows.length;
    const sheetExceedsMaxRows = Boolean(maxRows && sheetLength > maxRows);
    let issuesCount = 0;

    if (sheetExceedsMaxRows) {
      issuesCount += 1;
    } else {
      for (let rowIndex = 0; rowIndex < sheetLength; rowIndex += 1) {
        const rawRow = validRows[rowIndex];
        const parseResult = schema.safeParse(rawRow);

        const parsedRow: ParseExcelFileRow<T> = {
          ...(rawRow as T),
          rowNum: (rawRow.__rowNum__ as number) + 1,
          issues: parseResult.success ? [] : parseResult.error.issues,
        };

        rows.push(parsedRow);
      }
    }

    const rowsWithIssues = rows.filter((row) => {
      if (row.issues.length > 0) {
        issuesCount += row.issues.length;

        return true;
      }

      return false;
    });

    const hasError = issuesCount > 0;

    newSheets.push({
      name,
      index,
      rows,
      hasError,
      issuesCount,
      rowsWithIssues,
      data: validRows as T[],
      exceedsMaxRows: sheetExceedsMaxRows,
    });
  }

  let issuesCount = 0;

  const sheetsWithIssues = newSheets.filter((sheet) => {
    if (sheet.issuesCount > 0) {
      issuesCount += sheet.issuesCount;

      return true;
    }

    return false;
  });

  const hasError = issuesCount > 0;

  return {
    sheets: newSheets,
    sheetsWithIssues,
    issuesCount,
    hasError,
    workbook,
  };
}

export default parseExcelFile;
