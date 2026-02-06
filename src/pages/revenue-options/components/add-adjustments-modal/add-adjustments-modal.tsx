import { useCallback, useMemo, useState } from 'react';

import { BlobServiceClient } from '@azure/storage-blob';
import { t } from 'i18next';
import { useNavigate } from 'react-router-dom';

import { Modal, Tabs, UploadBatch } from 'components';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { PARAMETERS } from 'constants/endpoints';
import { UPLOADS_LOGS } from 'constants/routes';
import { useModal, useNotification, useReactMutate } from 'hooks';
import { revisionsStore } from 'store';

import { getErrorCols, makeFileChecks, makePercentChecks } from './add-adjustments-modal-data';

import type { AddAdjustmentsModalProps } from './add-adjustments-modal-types';
import type { ModalOnOkProps } from 'components';
import type { ImportLogsFileUploadResponse } from 'types/api/parameters/import-logs';
import type { ZodSchema } from 'zod';

function AddAdjustmentsModal(props: AddAdjustmentsModalProps) {
  const { open, setOpen, revisionId } = props || {};
  const [filesToUpload, setFilesToUpload] = useState<File[]>([]);
  const { revisionCode } = revisionsStore.getState();
  const [tab, setTab] = useState('ADJUSTMENT-BY-FILE');
  const { mutateAsync: createFile, isLoading: fileCreating } = useReactMutate<ImportLogsFileUploadResponse>();
  const { mutateAsync: updateStatus, isLoading: statusLoading } = useReactMutate();
  const navigate = useNavigate();
  const { modal } = useModal();
  const { notification } = useNotification();
  const isAnyLoading = fileCreating || statusLoading;

  const fileChecks = useMemo(() => {
    return makeFileChecks(revisionCode || '');
  }, [revisionCode]);

  const percentChecks = useMemo(() => {
    return makePercentChecks(revisionCode || '');
  }, [revisionCode]);

  const addAdjustmentsModalTabs = [
    {
      id: 'ADJUSTMENT-BY-FILE',
      title: t('pages.revenue-options.blhs-revenue-adjustments.modals.create-adjustment.tabs.by-file'),
      content: (
        <UploadBatch
          templateUrl="revisions/adjustments/template?type=adjustByFile"
          templateButtonText={t('pages.revenue-options.blhs-revenue-adjustments.modals.create-adjustment.buttons.template')}
          isUploading={isAnyLoading}
          schema={fileChecks as ZodSchema}
          errorColumns={getErrorCols(fileChecks)}
          setFilesToUpload={setFilesToUpload}
          fileName="template_adjustments"
        />
      ),
    },
    {
      id: 'ADJUSTMENT-BY-PERCENTAGE',
      title: t('pages.revenue-options.blhs-revenue-adjustments.modals.create-adjustment.tabs.by-percentage'),
      content: (
        <UploadBatch
          templateUrl="revisions/adjustments/template?type=adjustByPercentage"
          templateButtonText={t('pages.revenue-options.blhs-revenue-adjustments.modals.create-adjustment.buttons.template')}
          isUploading={isAnyLoading}
          schema={percentChecks as ZodSchema}
          errorColumns={getErrorCols(percentChecks)}
          setFilesToUpload={setFilesToUpload}
          fileName="template_adjustments"
        />
      ),
    },
  ];

  const onCancel = useCallback(() => {
    setOpen(false);
  }, [setOpen]);

  const onOk = async (cb: ModalOnOkProps) => {
    if (filesToUpload.length < 1) {
      cb.onFailedCallback();

      return;
    }

    if (isAnyLoading) {
      cb.onFailedCallback();

      notification({
        variant: 'info',
        title: 'Operation in progress',
      });
    }

    const file = filesToUpload[0];
    let data: ImportLogsFileUploadResponse;

    try {
      const response = await createFile({
        url: PARAMETERS.IMPORT_LOGS.FILE_UPLOAD,
        json: {
          entity: tab,
          fileType: 'EXCEL',
          revisionId,
        },
        method: 'post',
      });

      data = response.data as ImportLogsFileUploadResponse;
    } catch {
      notification({
        variant: 'error',
        content: 'Error uploading file',
        autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
      });

      cb.onFailedCallback();

      return;
    }

    const { blobUrl, sasToken, fileName, importLogId } = data;

    const blobUrlParts = blobUrl.split('/');
    const url = `https://${blobUrlParts[2]}`;
    const container = blobUrlParts[3];

    const blobService = new BlobServiceClient([url, sasToken].join('?'));
    const containerClient = blobService.getContainerClient(container);

    const blobClient = containerClient.getBlockBlobClient(fileName);
    const { errorCode } = await blobClient.uploadData(file, {
      blobHTTPHeaders: {
        blobContentType: file.type,
      },
    });

    if (errorCode) {
      notification({
        variant: 'error',
        content: errorCode,
        autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
      });

      cb.onFailedCallback();

      return;
    }

    updateStatus(
      {
        url: PARAMETERS.IMPORT_LOGS.BY_ID.STATUS(importLogId),
        method: 'PUT',
        json: {
          status: 'UPLOADED',
        },
      },
      {
        onSuccess: () => {
          setOpen(false);
          cb.onSuccessCallback();

          modal({
            variant: 'info',
            title: t('pages.parameters.aircraft.modal.upload-modal.title'),
            subTitle: t('pages.parameters.aircraft.modal.upload-modal.subtitle'),
            okButtonContent: t('pages.parameters.aircraft.modal.upload-modal.buttons.ok'),
            cancelButtonContent: t('pages.parameters.aircraft.modal.upload-modal.buttons.cancel'),
            onOk: ({ onSuccessCallback }) => {
              onSuccessCallback();
              navigate(`${UPLOADS_LOGS}/?tab=Upload`);
            },
            onCancel: () => {},
          });
        },
        onError: ({ error }) => {
          notification({
            variant: 'error',
            content: error?.message || 'Error updating status',
            autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
          });

          cb.onFailedCallback();
        },
      },
    );
  };

  return (
    <Modal
      open={open}
      setOpen={setOpen}
      onCancel={onCancel}
      onOk={onOk}
      variant="window"
      subTitle={t('pages.revenue-options.blhs-revenue-adjustments.modals.create-adjustment.subtitle')}
      title={t('pages.revenue-options.blhs-revenue-adjustments.modals.create-adjustment.title')}>
      <Tabs
        grow
        defaultValue={tab}
        onChange={(tabId) => setTab(tabId || 'ADJUSTMENT-BY-FILE')}
        tabs={addAdjustmentsModalTabs}
      />
    </Modal>
  );
}

export default AddAdjustmentsModal;
