import { useCallback, useEffect, useState } from 'react';

import { BlobServiceClient } from '@azure/storage-blob';
import { t } from 'i18next';
import { TbFileUpload } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';

import { Modal, Tabs, UploadBatch } from 'components';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import ENDPOINTS from 'constants/endpoints';
import { UPLOADS_LOGS } from 'constants/routes';
import { useModal, useNotification, useReactMutate } from 'hooks';

import {
  createEventsSchema,
  updateEventSchema,
  uploadErrorsColumnsForCreateEvents,
  uploadErrorsColumnsForUpdateEvents,
} from './create-or-update-events-data';

import type { CreateOrUpdateEventsModalProps } from './create-or-update-events-types';
import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { ImportLogsFileUploadResponse } from 'types/api/parameters/import-logs';

function CreateOrUpdateEventsModal(props: CreateOrUpdateEventsModalProps) {
  const { open, setOpen, revision, invalidate, revisionId } = props || {};
  const [filesToUpload, setFilesToUpload] = useState<File[]>([]);
  const [hasErrorsInSheet, setHasErrorsInSheet] = useState<boolean>(true);
  const [loading, setLoading] = useState(false);
  const { mutateAsync: createFile } = useReactMutate<ImportLogsFileUploadResponse>();
  const { mutateAsync: changeStatus } = useReactMutate();
  const { modal } = useModal();
  const navigate = useNavigate();
  const { notification } = useNotification();
  const [tabType, setTabType] = useState('EVENT-ADD');

  useEffect(() => {
    setHasErrorsInSheet(filesToUpload.length === 0);
  }, [filesToUpload]);

  function getCreateEventsSchemaKeys(): string[] {
    const schema = createEventsSchema('');

    return Object.keys(schema.shape);
  }

  function getExpectedHeadersForUpdateEvents(): string[] {
    const schema = updateEventSchema('');

    return Object.keys(schema.shape);
  }

  const createOrUpdateModalTabs = [
    {
      id: 'EVENT-ADD',
      title: t('pages.revenue-options.revision-events.modals.create-or-update-events.tabs.add-new-events'),
      content: (
        <UploadBatch
          templateUrl={ENDPOINTS.EVENTS.EXCEL_CREATE_TEMPLATE}
          templateButtonText={t('pages.revenue-options.revision-events.buttons.new-events-template')}
          schema={createEventsSchema(revision?.revisionCode ?? '')}
          errorColumns={uploadErrorsColumnsForCreateEvents}
          setFilesToUpload={setFilesToUpload}
          isUploading={loading}
          onErrorsInSheetChange={(hasErrors) => setHasErrorsInSheet(hasErrors)}
          expectedHeaders={getCreateEventsSchemaKeys()}
          headerRange="A1:W1"
          fileName="NewEvents_template"
        />
      ),
    },
    {
      id: 'EVENT-UPDATE',
      title: t('pages.revenue-options.revision-events.modals.create-or-update-events.tabs.update-events'),
      content: (
        <UploadBatch
          templateUrl={ENDPOINTS.EVENTS.EXCEL_UPDATE_TEMPLATE}
          templateButtonText={t('pages.revenue-options.revision-events.buttons.update-events-template')}
          schema={updateEventSchema(revision?.revisionCode ?? '')}
          onErrorsInSheetChange={(hasErrors) => setHasErrorsInSheet(hasErrors)}
          isUploading={loading}
          errorColumns={uploadErrorsColumnsForUpdateEvents}
          expectedHeaders={getExpectedHeadersForUpdateEvents()}
          headerRange="A1:AA1"
          setFilesToUpload={setFilesToUpload}
          fileName="UpdateEvents_template"
        />
      ),
    },
  ];

  const onCancel = useCallback(() => {
    setOpen(false);
  }, [setOpen]);

  const onClosed = () => {
    setOpen(false);
    setLoading(false);
    setFilesToUpload([]);
  };

  const onOk = async ({ onSuccessCallback, onFailedCallback }: ModalOnOkProps) => {
    if (filesToUpload.length > 0) {
      for await (const [, file] of filesToUpload.entries()) {
        const { type } = file;

        const { data, error } = await createFile({
          url: ENDPOINTS.PARAMETERS.IMPORT_LOGS.FILE_UPLOAD,
          json: {
            entity: tabType,
            fileType: 'EXCEL',
            revisionId,
          },
          method: 'post',
        });

        if (error) {
          throw new Error(String(data?.message));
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
            blobContentType: type,
          },
        });

        if (errorCode) {
          throw new Error(errorCode);
        }

        await changeStatus(
          {
            url: ENDPOINTS.PARAMETERS.IMPORT_LOGS.BY_ID.STATUS(importLogId),
            method: 'PUT',
            json: {
              status: 'UPLOADED',
            },
          },
          {
            onSuccess: () => {
              modal({
                title: t('pages.parameters.aircraft.modal.upload-modal.title'),
                subTitle: t('pages.parameters.aircraft.modal.upload-modal.subtitle'),
                cancelButtonContent: t('pages.parameters.aircraft.modal.upload-modal.buttons.cancel'),
                okButtonContent: t('pages.parameters.aircraft.modal.upload-modal.buttons.ok'),
                logo: <TbFileUpload className="size-14 text-cardinal-700" />,
                onCancel: () => undefined,
                onOk: (args) => {
                  navigate(UPLOADS_LOGS);
                  onClosed();
                  onSuccessCallback();
                  args.onSuccessCallback();
                },
                disableOnOkButton: hasErrorsInSheet,
              });

              setLoading(false);
              onSuccessCallback();
              invalidate();
            },
            onError: ({ error }) => {
              setLoading(false);
              onFailedCallback();

              notification({
                variant: 'error',
                content: error?.message,
                autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
              });
            },
          },
        );
      }
    }
  };

  return (
    <Modal
      open={open}
      setOpen={setOpen}
      onCancel={onCancel}
      onOk={onOk}
      onClose={onClosed}
      disableOnOkButton={hasErrorsInSheet}
      variant="window"
      subTitle="Adjust operational and financial details for each event"
      title="New Revision Events">
      <Tabs grow defaultValue={tabType} onChange={(tab) => setTabType(tab || 'EVENT-UPDATE')} tabs={createOrUpdateModalTabs} />
    </Modal>
  );
}

export default CreateOrUpdateEventsModal;
