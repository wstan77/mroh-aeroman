import { useState } from 'react';

import { BlobServiceClient } from '@azure/storage-blob';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { TbFileUpload } from 'react-icons/tb';
import { VscError } from 'react-icons/vsc';
import { useNavigate, useParams } from 'react-router-dom';

import { FormInputNumber, Modal, Tabs, UploadBatch } from 'components';
import Search from 'components/search';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { PARAMETERS } from 'constants/endpoints';
import { UPLOADS_LOGS } from 'constants/routes';
import { useModal, useNotification, useReactMutate } from 'hooks';
import { ApiErrorsEnum } from 'types/api/api';
import { isEmpty } from 'utils';

import { uploadErrorsColumns } from './event-sizing-data';
import { eventSizingBatchSchema, eventSizingSchema } from './event-sizing-type';

import type { EventSizingFormState } from './event-sizing-type';
import type { InputNumberProps, SelectOption } from 'components';
import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { CustomerForFleetType, Hangar, UseState } from 'types';
import type { ImportLogsFileUploadResponse } from 'types/api/parameters/import-logs';

type EventSizingModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: EventSizingFormState;
  revisionId: string;
  revisionCode: string;
};

const defaultInputNumberProps: InputNumberProps = {
  maxLength: 3,
  decimals: 1,
};

function EventSizingModal(props: EventSizingModalProps) {
  const { open, setOpen, invalidate, formState, revisionCode } = props;
  const { isNew, values, selectedEvent } = formState;

  const [activeTab, setActiveTab] = useState<string | null>('single');
  const [filesToUpload, setFilesToUpload] = useState<File[]>([]);
  const [hasErrorsInSheet, setHasErrorsInSheet] = useState(false);
  const [loading, setLoading] = useState(false);

  const { revisionId } = useParams();

  const { t } = useTranslation();
  const { mutate, isLoading } = useReactMutate();
  const { mutateAsync: createFile } = useReactMutate<ImportLogsFileUploadResponse>();
  const { mutateAsync: changeStatus } = useReactMutate();

  const { modal } = useModal();
  const { modal: deleteErrorModal } = useModal();
  const { notification } = useNotification();
  const navigate = useNavigate();
  const [selectedHangar, setSelectedHangar] = useState<SelectOption<Hangar>>({
    name: selectedEvent?.hangarName ?? '',
    value: selectedEvent?.hangarId ?? '',
  });

  const [selectedFleetType, setSelectedFleetType] = useState<SelectOption<CustomerForFleetType>>({
    name: selectedEvent?.fleetTypeName ?? '',
    value: selectedEvent?.fleetTypeId ?? '',
  });

  const { control, trigger, getValues, reset } = useForm({
    values,
    mode: 'onChange',
    resolver: zodResolver(eventSizingSchema),
  });

  const onClose = () => {
    setOpen(false);
    setFilesToUpload([]);
    setSelectedFleetType({ name: '', value: '' });
    setSelectedHangar({ name: '', value: '' });
    reset();
  };

  const onHangarSelection = (option: SelectOption<Hangar>) => {
    setSelectedHangar(option);
  };

  const onFleetTypeSelection = (option: SelectOption<CustomerForFleetType>) => {
    setSelectedFleetType(option);
  };

  const onUpload = async ({ onFailedCallback, onSuccessCallback }: ModalOnOkProps) => {
    if (filesToUpload.length > 0) {
      setLoading(true);

      try {
        for await (const [, file] of filesToUpload.entries()) {
          const { type } = file;

          const { data, error } = await createFile({
            url: PARAMETERS.IMPORT_LOGS.FILE_UPLOAD,
            json: {
              entity: 'DYNAMICEVENTSIZING',
              fileType: 'EXCEL',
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
              url: PARAMETERS.IMPORT_LOGS.BY_ID.STATUS(importLogId),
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
                    onClose();
                    onSuccessCallback();
                    args.onSuccessCallback();
                  },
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
      } catch (error) {
        const { message } = error as Error;

        setLoading(false);
        onFailedCallback();
        notification({ variant: 'error', content: message, autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT });
      }
    }
  };

  function handleOk({ onSuccessCallback }: { onSuccessCallback: () => void }) {
    onSuccessCallback();
  }

  const onSubmit = async ({ onFailedCallback, onSuccessCallback }: ModalOnOkProps) => {
    const isFormValid = await trigger();

    if (!isFormValid) {
      onFailedCallback();

      return;
    }

    const { fleetTypeSize } = getValues();

    mutate(
      {
        url: isNew
          ? PARAMETERS.REVISIONS.BY_ID.DYNAMIC_EVENT_SIZING.CREATE
          : PARAMETERS.REVISIONS.BY_ID.DYNAMIC_EVENT_SIZING.EVENT_UPDATE(selectedEvent?.dynamicEventSizingId ?? ''),
        method: isNew ? 'POST' : 'PUT',
        json: {
          revisionId,
          hangarId: selectedHangar.value,
          fleetTypeSize: Number(fleetTypeSize),
          fleetTypeId: selectedFleetType.value,
        },
      },
      {
        onSettled: (_, error) => {
          const data = error?.data;

          if (error?.data) {
            // Use error key from ApiErrorsEnum for already exists
            const alreadyExists = error.data.error === ApiErrorsEnum.DYNAMIC_EVENT_SIZING_ALREADY_EXISTS;
            const isRestrictedFleetType = error.data.error === ApiErrorsEnum.DYNAMIC_EVENT_SIZING_RESTRICTED_FLEET_TYPE;

            const failedDuplicateKey = isNew
              ? 'texts.notifications.failed-to-create-duplicate'
              : 'texts.notifications.failed-to-edit-duplicate';

            const failedRestrictedFleetTypeKey = isNew
              ? 'texts.notifications.failed-to-create-restricted-fleet-type'
              : 'texts.notifications.failed-to-update-restricted-fleet-type';

            const failedKey = isNew ? 'texts.notifications.failed-to-create' : 'texts.notifications.failed-to-edit';

            type FailureMessageKey = typeof failedDuplicateKey | typeof failedRestrictedFleetTypeKey | typeof failedKey;

            let failureMessageKey: FailureMessageKey = failedKey;

            const message = Array.isArray(data?.message) ? data?.message.join(' ') : (data?.message ?? '');

            if (/associated with/i.test(message ?? '')) {
              deleteErrorModal({
                variant: 'info',
                logo: <VscError className="size-16 text-cardinal-700" />,
                title: t('texts.notifications.prevent-update-failed-to-delete-title'),
                subTitle: message,
                onOk: handleOk,
                okButtonContent: 'Cancel',
              });

              onSuccessCallback();

              return;
            }

            if (alreadyExists) {
              failureMessageKey = failedDuplicateKey;
            }

            if (isRestrictedFleetType) {
              failureMessageKey = failedRestrictedFleetTypeKey;
            }

            notification({
              variant: 'error',
              content: (
                <Trans
                  i18nKey={failureMessageKey}
                  values={{
                    type: 'Event Sizing',
                    name: selectedHangar.name,
                    fleetType: selectedFleetType.name,
                    hangarName: selectedHangar.name,
                  }}
                />
              ),
              autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
            });

            onFailedCallback();
          } else {
            invalidate();

            notification({
              variant: 'success',
              content: (
                <Trans
                  i18nKey={isNew ? 'texts.notifications.created-successfully' : 'texts.notifications.updated-successfully'}
                  values={{
                    type: 'Event Sizing',
                    name: selectedHangar.name,
                  }}
                />
              ),
              autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
            });

            onSuccessCallback();
          }
        },
      },
    );
  };

  const tabs = [
    {
      id: 'single',
      title: t('pages.parameters.aircraft.modal.tabs.single'),
      content: (
        <div className="flex flex-col gap-3">
          <Search.Hangar
            label={t('pages.parameters.event-sizing.hangar-name')}
            placeholder={t('pages.parameters.event-sizing.hangar-name')}
            revisionId={revisionId || ''}
            controller={{ control, name: 'hangarName' }}
            onSelectOption={onHangarSelection}
          />

          <Search.FleetType
            label={t('pages.parameters.event-sizing.fleet-type-name')}
            placeholder={t('pages.parameters.event-sizing.fleet-type-name')}
            controller={{ control, name: 'fleetTypeName' }}
            onSelectOption={onFleetTypeSelection}
          />

          <FormInputNumber
            placeholder={t('pages.parameters.event-sizing.size')}
            label={t('pages.parameters.event-sizing.size')}
            controller={{ control, name: 'fleetTypeSize' }}
            {...defaultInputNumberProps}
          />
        </div>
      ),
    },
    {
      id: 'multiple',
      title: t('pages.parameters.aircraft.modal.tabs.multiple'),
      content: (
        <UploadBatch
          key="multiple-edit"
          templateUrl={PARAMETERS.REVISIONS.BY_ID.DYNAMIC_EVENT_SIZING.TEMPLATE}
          schema={eventSizingBatchSchema(revisionCode)}
          errorColumns={uploadErrorsColumns}
          setFilesToUpload={setFilesToUpload}
          isUploading={loading}
          headerRange="A1:Z1"
          expectedHeaders={['Revision Code', 'Hangar Name', 'Fleet Type Name', 'Size (Lines)']}
          onErrorsInSheetChange={setHasErrorsInSheet}
          templateButtonText={t('pages.parameters.event-sizing.upload-template')}
          uniqueFields={['Fleet Type Name', 'Revision Code', 'Hangar Name']}
          fileName="template_eventsizing"
        />
      ),
    },
  ];

  return (
    <Modal
      shouldReRender
      className={hasErrorsInSheet && activeTab === 'multiple' ? 'min-w-[559px]' : 'min-w-[489px]'}
      variant="window"
      allowOnClose
      open={open}
      title={isNew ? t('pages.parameters.event-sizing.modal-new') : t('pages.parameters.event-sizing.modal-edit')}
      subTitle={t('pages.parameters.event-sizing.single-upload-description')}
      onOk={activeTab === 'single' ? onSubmit : onUpload}
      onCancel={onClose}
      onClose={onClose}
      okButtonContent={
        isNew ? t('pages.parameters.flags-parameter.modal.create') : t('pages.parameters.flags-parameter.modal.updated')
      }
      disableOnOkButton={activeTab === 'multiple' ? isEmpty(filesToUpload) || loading : isLoading}>
      {isNew ? <Tabs tabs={tabs} defaultValue="single" onChange={setActiveTab} modal /> : tabs[0].content}
    </Modal>
  );
}

export default EventSizingModal;
