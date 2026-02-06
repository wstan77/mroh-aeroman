import { Menu } from '@mantine/core';
import { t } from 'i18next';
import { LuDownload } from 'react-icons/lu';

import Button from 'components/button';
import { kyRequest } from 'services';
import downloadBlob from 'utils/dowload-blob';

import DownloadButtonStyles from './download-button-styles';
import { DownloadTypes } from './download-button-types';

import type { DownloadButtonProps } from './download-button-types';
import type { DownloadType } from 'types';

function DownloadButton(props: DownloadButtonProps) {
  const { path, searchText, filename, searchDate, filters, ...rest } = props;
  const { actionsContainer, menuItem, excelMenuItem } = DownloadButtonStyles();

  async function handleDownload(downloadType: DownloadType) {
    const params = {
      searchText,
      searchDate,
      ...filters,
    };

    const searchParams = Object.fromEntries(Object.entries(params).filter(([_, value]) => value !== ''));

    const response = await kyRequest({
      url: `${path}/${downloadType.toLocaleLowerCase()}`,
      searchParams: new URLSearchParams(Object.entries(searchParams).map(([key, value]) => [key, value ?? ''])),
      timeout: Number(process.env.REGISTER_DOWNLOAD_TIMEOUT),
    });

    const blob = await response.blob();

    downloadBlob(blob, filename, downloadType);
  }

  return (
    <div className={actionsContainer()}>
      <Menu shadow="md" width={138}>
        <Menu.Target>
          <Button startAdornment={<LuDownload />} variant="secondary" {...rest}>
            {t('pages.parameters.download')}
          </Button>
        </Menu.Target>

        <Menu.Dropdown className="p-0">
          <Menu.Item
            onClick={() => handleDownload(DownloadTypes.EXCEL)}
            classNames={{
              item: `${menuItem()} ${excelMenuItem()}`,
            }}>
            {t('pages.parameters.excel-file')}
          </Menu.Item>

          <Menu.Item
            onClick={() => handleDownload(DownloadTypes.CSV)}
            classNames={{
              item: menuItem(),
            }}>
            {t('pages.parameters.csv-file')}
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </div>
  );
}

export default DownloadButton;
