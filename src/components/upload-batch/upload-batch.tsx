import { useEffect, useState } from 'react';

import { Collapse } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { LuDownload } from 'react-icons/lu';
import { read, utils, write } from 'xlsx';

import Button from 'components/button';
import { Dropzone } from 'components/dropzone';
import Table from 'components/table';
import { useNotification } from 'hooks';
import { kyRequest } from 'services';
import { parseExcelFile } from 'utils';
import downloadBlob from 'utils/dowload-blob';

import UploadBatchStyles from './upload-batch-styles';

import type { ColumnDef } from '@tanstack/react-table';
import type { FileRejection } from 'react-dropzone';
import type { ApiError, UseState } from 'types';
import type { ParseExcelFileRow, ParseExcelFileSheet } from 'utils';
import type { ZodSchema } from 'zod';

const { container, templateContainer, uploadContainer, titles, errorsContainer, errorsText, description } = UploadBatchStyles();

type UploadBatchProps<T> = {
  templateUrl: string;
  schema: ZodSchema<T>;
  errorColumns: ColumnDef<ParseExcelFileRow<T>>[];
  setFilesToUpload: UseState<File[]>;
  isUploading?: boolean;
  templateButtonText?: string;
  headerRange?: string;
  expectedHeaders?: string[];
  onErrorsInSheetChange?: (hasError: boolean) => void;
  setTotalRows?: UseState<number>;
  uniqueFields?: (keyof T)[];
  fileName?: string;
};

type DragZoneError = { fileName: string; message: string };

const FILE_SIZE_LIMIT_10MB = 10_000_000;
const validMimeTypes = ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel'];

function UploadBatch<T>(props: UploadBatchProps<T>) {
  const [dragZoneError, setDragZoneError] = useState<DragZoneError | null>(null);
  const {
    templateUrl,
    schema,
    errorColumns,
    setFilesToUpload,
    isUploading,
    templateButtonText,
    onErrorsInSheetChange,
    setTotalRows,
    uniqueFields,
    fileName = 'template',
  } = props;
  const { t } = useTranslation();

  const [loading, setLoading] = useState(false);
  const [errorsInSheet, setErrorsInSheet] = useState<ParseExcelFileSheet<T>>();
  const [invalidFile, setInvalidFile] = useState(false);
  const [showDropzone, setShowDropzone] = useState(true);

  const { notification } = useNotification();

  useEffect(() => {
    onErrorsInSheetChange?.(!!errorsInSheet);
  }, [errorsInSheet, onErrorsInSheetChange]);

  async function handleDownload() {
    const response = await kyRequest<Blob>({
      url: templateUrl,
    });

    const blob = await response.blob();

    downloadBlob(blob, fileName, 'EXCEL');
  }

  const onDropAccepted = async (files: File[]) => {
    setFilesToUpload([]);
    setLoading(true);

    try {
      const file = files?.[0];

      if (!validMimeTypes.includes(file.type)) {
        setInvalidFile(true);

        setDragZoneError({
          fileName: files?.[0].name,
          message: t('components.upload-batch.errors.invalid-format'),
        });

        setLoading(false);

        return;
      }

      if (file.size > FILE_SIZE_LIMIT_10MB) {
        setInvalidFile(true);

        setDragZoneError({
          fileName: files?.[0].name,
          message: t('components.upload-batch.errors.exceeds-file-size', { maxSize: '10MB' }),
        });

        setLoading(false);

        return; // avoid to proccess large file
      }

      const arrayBuffer = await file.arrayBuffer();

      try {
        const workbook = read(arrayBuffer, { type: 'array' });

        if (!workbook.SheetNames.length) {
          setInvalidFile(true);

          setDragZoneError({
            fileName: files?.[0].name,
            message: t('components.upload-batch.errors.invalid-format'),
          });
        }
      } catch {
        setInvalidFile(true);

        setDragZoneError({
          fileName: files?.[0].name,
          message: t('components.upload-batch.errors.invalid-format'),
        });
      }

      const { sheets, sheetsWithIssues, hasError, workbook } = await parseExcelFile({
        file,
        sheets: [{ schema, range: 'A1:I10001' }],
        type: 'string',
        raw: true,
      });

      const { SheetNames, Sheets, bookType } = workbook;

      const sheetName = SheetNames[0];
      const sheet = Sheets[sheetName];
      const { headerRange, expectedHeaders } = props;

      if (expectedHeaders && headerRange) {
        const range = utils.decode_range(sheet['!ref'] || headerRange);
        const actualHeaders: string[] = [];

        for (let C = range.s.c; C <= range.e.c; ++C) {
          const cellAddress = utils.encode_cell({ c: C, r: 0 });
          const cell = sheet[cellAddress];

          actualHeaders.push(cell ? cell.v.toString().trim() : '');
        }

        const sameLengthHeaders = expectedHeaders.length === actualHeaders.length;

        const isValidHeaders = sameLengthHeaders && expectedHeaders.every((header, idx) => header === actualHeaders[idx]);

        if (!isValidHeaders) {
          setInvalidFile(true);

          setDragZoneError({
            fileName: files?.[0].name,
            message: t('components.upload-batch.errors.wrong-file-structure'),
          });

          setLoading(false);

          return;
        }
      }

      if (bookType !== 'xlsx') {
        setDragZoneError({
          fileName: files?.[0].name,
          message: t('components.upload-batch.errors.invalid-format'),
        });
      }

      if (uniqueFields && uniqueFields.length > 0) {
        const data = sheets?.[0]?.data ?? [];
        const seen = new Set<string>();
        const duplicated: { row: number; key: string }[] = [];
        const isSingleField = uniqueFields.length === 1;

        const isEmpty = (val: unknown) => val === null || val === undefined || val === '';

        data.forEach((row, index) => {
          const rowIndex = index + 2; // header must be the 2nd row in excel

          // Normalize values (trim strings)
          const values = uniqueFields.map((field) => {
            const raw = row[field];

            return typeof raw === 'string' ? raw.trim() : raw;
          });

          if (isSingleField) {
            // Case 1: single unique field -> ignore empty values
            const value = values[0];

            if (isEmpty(value)) {
              return; // ignore this row
            }

            const key = String(value);

            if (seen.has(key)) {
              duplicated.push({ row: rowIndex, key });
            } else {
              seen.add(key);
            }
          } else {
            // Case 2: combination of multiple fields
            const allEmpty = values.every(isEmpty);

            if (allEmpty) {
              return; // completely empty row in unique fields -> ignore
            }

            // key = combination of all fields
            const key = values.join('|');

            if (seen.has(key)) {
              duplicated.push({ row: rowIndex, key });
            } else {
              seen.add(key);
            }
          }
        });

        if (duplicated.length > 0) {
          setInvalidFile(true);
          setLoading(false);

          setDragZoneError({
            fileName: file.name,
            message: isSingleField
              ? `Duplicated field: ${String(uniqueFields[0])}` // force to be a string (for the type key[T])
              : `Duplicated combination of fields: ${uniqueFields.join(', ')}`,
          });

          return;
        }
      }

      if (sheets?.[0].data.length === 0) {
        throw new Error(t('components.upload-batch.errors.empty-file'));
      }

      const rows = Object.keys(Sheets[sheetName])?.filter((key) => ['A'].includes(key[0]));

      if (rows.length > 10_000) {
        throw new Error(t('components.upload-batch.errors.exceeds-max-rows', { maxRows: 10_000 }));
      }

      setLoading(false);

      if (hasError) {
        const [sheetWithIssues] = sheetsWithIssues;

        setErrorsInSheet(sheetWithIssues);
      } else {
        if (setTotalRows) {
          setTotalRows(sheets[0].data.length);
        }

        const [sheet] = sheets;
        const { data } = sheet;

        const newWorkbook = utils.book_new();
        const newSheet = utils.json_to_sheet(data);

        utils.book_append_sheet(newWorkbook, newSheet, 'Template');

        const arrayBuffer = write(newWorkbook, { type: 'buffer' });
        const blob = new Blob([arrayBuffer], { type: 'application/octet-stream' });

        setErrorsInSheet(undefined);

        setFilesToUpload([
          new File([blob], file.name, {
            type: file.type,
          }),
        ]);
      }
    } catch (error) {
      setLoading(false);

      notification({
        variant: 'error',
        content: (error as ApiError).message,
        autoCloseDuration: 12000,
      });
    }
  };

  const onDrag = () => {
    setErrorsInSheet(undefined);
    setFilesToUpload([]);
    setDragZoneError(null);
    setInvalidFile(false);
  };

  const onClear = () => {
    setErrorsInSheet(undefined);
    setFilesToUpload([]);
    setDragZoneError(null);
    setInvalidFile(false);

    setShowDropzone(false);
    setTimeout(() => setShowDropzone(true), 0);
  };

  function handleDropRejected(rejections: FileRejection[]) {
    const [rejected] = rejections;

    if (rejected) {
      if (rejected.errors[0].code.includes('file-invalid-type')) {
        setDragZoneError({
          fileName: rejected.file.name,
          message: t('components.upload-batch.errors.invalid-format'),
        });
      }
    }
  }

  return (
    <div className={container()}>
      <div className={templateContainer()}>
        <p className={titles()}>{t('components.upload-batch.download-template')}</p>

        <Button variant="secondary" startAdornment={<LuDownload />} onClick={handleDownload}>
          {templateButtonText ?? 'Parameter template.xlsx'}
        </Button>
      </div>

      <div className={uploadContainer()}>
        <p className={titles()}>{t('components.upload-batch.upload-file')}</p>

        <p className={description()}>{t('components.upload-batch.upload-file-description')}</p>

        {showDropzone && (
          <Dropzone
            accept={{
              'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xls', '.xlsx'],
              'application/vnd.ms-excel': ['.xls', '.xlsx'],
              'text/csv': ['.csv'],
            }}
            isLoading={loading}
            onDropAccepted={onDropAccepted}
            onDrop={onDrag}
            isUploading={isUploading}
            invalidFile={invalidFile}
            onDropRejected={handleDropRejected}
            dragZoneError={dragZoneError}
            onClear={onClear}
          />
        )}
      </div>

      <Collapse in={(errorsInSheet?.hasError && !invalidFile) ?? false}>
        <div className={errorsContainer()}>
          <p className={errorsText()}>
            {`${errorsInSheet?.rowsWithIssues.reduce((count, row) => {
              return count + (row.issues?.length ?? 0);
            }, 0)} errors found...`}
          </p>

          <Table columns={errorColumns} data={errorsInSheet?.rowsWithIssues || []} variant="inModal" />
        </div>
      </Collapse>
    </div>
  );
}

export default UploadBatch;
