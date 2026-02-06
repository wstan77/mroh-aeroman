import type { ButtonProps } from 'components/button';

export enum DownloadTypes {
  EXCEL = 'EXCEL',
  CSV = 'CSV',
}

export type DownloadButtonProps = ButtonProps & {
  path: string;
  searchText: string;
  filename: string;
  searchDate?: string;
  filters?: { [key: string]: string | boolean | number };
};
