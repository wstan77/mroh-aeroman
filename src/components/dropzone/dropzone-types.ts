import type { ForwardedRef } from 'react';

import type { DropzoneOptions } from 'react-dropzone';

export type DropzoneMessage = {
  active?: string;
  inactive?: string;
  accepted?: string;
  rejected?: string;
  loading?: string;
  uploading?: string;
};

export type DropzoneProps = DropzoneOptions & {
  isLoading?: boolean;
  isUploading?: boolean;
  message?: DropzoneMessage;
  uploadProgress?: number;
  ref?: ForwardedRef<HTMLDivElement>;
  invalidFile?: boolean;
  dragZoneError?: { fileName: string; message: string } | null;
  onClear?: () => void;
};

export type DropzoneBoxType = {
  isDragAccept?: boolean;
  isDragReject?: boolean;
  isFocused?: boolean;
  disabled?: boolean;
  color?: string;
};

export type DropzoneBrowseType = {
  isDragActive?: boolean;
};
