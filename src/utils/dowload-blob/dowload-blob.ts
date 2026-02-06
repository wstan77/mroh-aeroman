import type { DownloadType } from 'types';

function downloadBlob(blob: Blob, filename: string, downloadType: DownloadType) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = downloadType === 'EXCEL' ? `${filename}.xlsx` : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

export default downloadBlob;
