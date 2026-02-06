import { useState } from 'react';

import { BlobServiceClient } from '@azure/storage-blob';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { TbFileUpload } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';

import { FormDatePicker, FormInput, Modal, Tabs, UploadBatch } from 'components';
import Search from 'components/search';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import ENDPOINTS from 'constants/endpoints';
import { UPLOADS_LOGS } from 'constants/routes';
import { useModal, useNotification, useReactMutate } from 'hooks';
import { isEmpty, isEqual } from 'utils';

import { emptyFleetTypeOption, uploadErrorsColumns } from './aircraft-data';
import { AircraftModalStyles } from './aircraft-styles';
import { aircraftBatchSchema, aircraftSingleSchema } from './aircraft-types';

import type { AircraftFormState, AircraftSingleSchema } from './aircraft-types';
import type { SelectOption } from 'components';
import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { CustomerForFleetType, UseState } from 'types';
import type { ImportLogsFileUploadResponse } from 'types/api/parameters/import-logs';

type AircraftModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: AircraftFormState;
};

const { longTab } = AircraftModalStyles();

function AircraftModal(props: AircraftModalProps) {
  const { open, setOpen, formState, invalidate } = props;
  const { isNew, values, selectedAircraft } = formState;

  const [activeTab, setActiveTab] = useState<string | null>('single');
  const [filesToUpload, setFilesToUpload] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasErrorsInSheet, setHasErrorsInSheet] = useState(false);

  const [selectedFleetType, setSelectedFleetType] = useState<SelectOption<CustomerForFleetType>>({
    name: selectedAircraft?.fleetTypeName ?? '',
    value: selectedAircraft?.fleetTypeId ?? '',
  });

  const { t } = useTranslation();
  const navigate = useNavigate();

  const { control, trigger, getValues, reset } = useForm<AircraftSingleSchema>({
    values,
    mode: 'onChange',
    resolver: zodResolver(aircraftSingleSchema),
  });

  const { mutate, isLoading } = useReactMutate();
  const { mutateAsync: createFile } = useReactMutate<ImportLogsFileUploadResponse>();
  const { mutateAsync: changeStatus } = useReactMutate();

  const { notification } = useNotification();
  const { modal } = useModal();

  const onSelectChange = (option: SelectOption<CustomerForFleetType>) => {
    setSelectedFleetType(option);
  };

  const onClosed = () => {
    setOpen(false);
    setLoading(false);
    setFilesToUpload([]);
    setSelectedFleetType(emptyFleetTypeOption);
    reset();
  };

  const tabs = [
    {
      id: 'single',
      title: t('pages.parameters.aircraft.modal.tabs.single'),
      content: (
        <div key="single-edit" className="flex flex-col gap-3">
          <FormInput
            label={t('pages.parameters.aircraft.modal.form.tail-number')}
            controller={{ control, name: 'tailNumber' }}
            nowhitespaces
            uppercase
          />

          <FormInput
            label={t('pages.parameters.aircraft.modal.form.ship-number')}
            controller={{ control, name: 'shipNumber' }}
            nowhitespaces
            uppercase
          />

          <Search.FleetType
            label={t('pages.parameters.aircraft.modal.form.fleet-type-name')}
            controller={{ control, name: 'fleetTypeId' }}
            onSelectOption={onSelectChange}
          />

          <FormDatePicker
            popoverProps={{
              zIndex: 350,
              withinPortal: false,
              position: 'bottom-start',
              middlewares: { flip: false, shift: false },
            }}
            clearable
            label={t('pages.parameters.aircraft.modal.form.aircraft-manufacturer-date')}
            controller={{
              control,
              name: 'manufacturerDate',
            }}
          />
        </div>
      ),
    },
    {
      id: 'multiple',
      title: t('pages.parameters.aircraft.modal.tabs.multiple'),
      content: (
        <UploadBatch
          key="multi-edit"
          templateUrl={ENDPOINTS.PARAMETERS.AIRCRAFT.EXCEL.TEMPLATE}
          schema={aircraftBatchSchema}
          errorColumns={uploadErrorsColumns}
          setFilesToUpload={setFilesToUpload}
          isUploading={loading}
          headerRange="A1:Z1"
          expectedHeaders={['Tail Number', 'Ship Number', 'Fleet Type Name', 'Aircraft Manufacturer Date']}
          onErrorsInSheetChange={setHasErrorsInSheet}
          uniqueFields={['Tail Number']}
          fileName="template_aircraft"
        />
      ),
    },
  ];

  const onSubmit = async ({ onFailedCallback, onSuccessCallback }: ModalOnOkProps) => {
    const isFormValid = await trigger();

    if (!isFormValid) {
      onFailedCallback();

      return;
    }

    const currentValues = getValues();

    if (isEqual(values, currentValues)) {
      notification({
        variant: 'info',
        content: t('utils.notification.record-already-exists'),
        autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
      });

      onFailedCallback();

      return;
    }

    mutate(
      {
        url: isNew
          ? ENDPOINTS.PARAMETERS.AIRCRAFT.DATA
          : ENDPOINTS.PARAMETERS.AIRCRAFT.BY_ID(formState.selectedAircraft.aircraftId),
        method: isNew ? 'POST' : 'PUT',
        json: {
          ...getValues(),
          fleetTypeId: selectedFleetType.value,
        },
      },
      {
        onSettled: (_, error) => {
          if (error?.data) {
            const alreadyExists = error.data.message?.includes('already exists');

            const failedDuplicateKey = isNew
              ? 'texts.notifications.failed-to-create-duplicate'
              : 'texts.notifications.failed-to-edit-duplicate';

            const failedKey = isNew ? 'texts.notifications.failed-to-create' : 'texts.notifications.failed-to-edit';

            notification({
              variant: 'error',
              content: (
                <Trans
                  i18nKey={alreadyExists ? failedDuplicateKey : failedKey}
                  values={{ type: t('pages.parameters.airCraft'), name: currentValues.tailNumber }}
                />
              ),
              autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
            });

            onFailedCallback();
          } else {
            notification({
              variant: 'success',
              content: (
                <Trans
                  i18nKey={isNew ? 'texts.notifications.created-successfully' : 'texts.notifications.updated-successfully'}
                  values={{ type: t('pages.parameters.airCraft'), name: currentValues.tailNumber }}
                />
              ),
              autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
            });

            onSuccessCallback();
            invalidate();
          }
        },
      },
    );
  };

  const onUpload = async ({ onFailedCallback, onSuccessCallback }: ModalOnOkProps) => {
    if (filesToUpload.length > 0) {
      setLoading(true);

      try {
        for await (const [, file] of filesToUpload.entries()) {
          const { type } = file;

          const { data, error } = await createFile({
            url: ENDPOINTS.PARAMETERS.IMPORT_LOGS.FILE_UPLOAD,
            json: {
              entity: 'AIRCRAFT',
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

  return (
    <Modal
      shouldReRender
      className={hasErrorsInSheet && activeTab === 'multiple' ? 'min-w-[559px]' : 'min-w-[489px]'}
      variant={activeTab === 'single' ? 'windowWithNoOverflow' : 'window'}
      title={
        isNew
          ? t('pages.parameters.aircraft.modal.new-aircraft-title')
          : t('pages.parameters.aircraft.modal.edit-aircraft-title')
      }
      subTitle={t('pages.parameters.aircraft.modal.subtitle')}
      open={open}
      setOpen={setOpen}
      onCancel={onClosed}
      onClose={onClosed}
      allowOnClose
      onOk={activeTab === 'single' ? onSubmit : onUpload}
      disableOnOkButton={activeTab === 'multiple' ? isEmpty(filesToUpload) || loading : isLoading}
      okButtonContent={isNew ? t('pages.parameters.created') : t('pages.parameters.updated')}>
      {isNew ? (
        <Tabs
          tabs={tabs}
          defaultValue="single"
          onChange={setActiveTab}
          modal
          tabButtonCustomClass={hasErrorsInSheet && activeTab === 'multiple' ? longTab() : undefined}
        />
      ) : (
        tabs[0].content
      )}
    </Modal>
  );
}

export default AircraftModal;
