import { useState } from 'react';

import { BlobServiceClient } from '@azure/storage-blob';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { TbFileUpload } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';

import { FormInput, FormPatternInput, Modal, Tabs, UploadBatch } from 'components';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import ENDPOINTS from 'constants/endpoints';
import { UPLOADS_LOGS } from 'constants/routes';
import { useModal, useNotification, useReactMutate } from 'hooks';
import { isEmpty, isEqual } from 'utils';

import { uploadErrorsColumns } from './check-type-parameters-data';
import { ChecktypeModalStyles } from './check-type-parameters-modal-styles';
import { checkTypeBatchParametersSchema, checkTypeParametersSchema } from './check-type-parameters-types';

import type { CheckTypeFormState, CheckTypeParametersSchema } from './check-type-parameters-types';
import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { UseState } from 'types';
import type { ImportLogsFileUploadResponse } from 'types/api/parameters/import-logs';

type CheckTypeParametersModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: CheckTypeFormState;
};

const { longTab } = ChecktypeModalStyles();

function CheckTypeParametersModal(props: CheckTypeParametersModalProps) {
  const { open, setOpen, formState, invalidate } = props;
  const { isNew, values, selectedCheckType, patternOptions } = formState;
  const [expandOnSelect, setExpandOnSelect] = useState(false);

  const { t } = useTranslation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string | null>('single');
  const [filesToUpload, setFilesToUpload] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasErrorsInSheet, setHasErrorsInSheet] = useState(false);

  const { control, trigger, getValues, reset } = useForm<CheckTypeParametersSchema>({
    values,
    mode: 'onChange',
    resolver: zodResolver(checkTypeParametersSchema),
  });

  const { mutate, isLoading } = useReactMutate();
  const { mutateAsync: createFile } = useReactMutate<ImportLogsFileUploadResponse>();
  const { mutateAsync: changeStatus } = useReactMutate();

  const { notification } = useNotification();
  const { modal } = useModal();

  const tabs = [
    {
      id: 'single',
      title: t('pages.parameters.aircraft.modal.tabs.single'),
      content: (
        <div key="single edit" className="flex flex-col gap-3">
          <FormInput
            label={t('pages.parameters.table-header-check-type-name')}
            controller={{ control, name: 'checkTypeName' }}
            nowhitespaces
            uppercase
          />

          <FormInput
            label={t('pages.parameters.table-header-check-type-additional-information')}
            controller={{ control, name: 'additionalInformation' }}
            nowhitespaces
            uppercase
          />

          <FormPatternInput
            label={t('pages.parameters.table-header-pattern')}
            controller={{ control, name: 'patternId' }}
            options={patternOptions ?? []}
            onFocus={() => setExpandOnSelect(true)}
            onBlur={() => setExpandOnSelect(false)}
          />
        </div>
      ),
    },
    {
      id: 'multiple',
      title: t('pages.parameters.aircraft.modal.tabs.multiple'),
      content: (
        <UploadBatch
          key="multi uploads"
          templateUrl={ENDPOINTS.PARAMETERS.CHECK_TYPE.EXCEL.TEMPLATE}
          schema={checkTypeBatchParametersSchema}
          errorColumns={uploadErrorsColumns}
          setFilesToUpload={setFilesToUpload}
          isUploading={loading}
          headerRange="A1:Z1"
          expectedHeaders={['CHECK TYPE NAME', 'ADDITIONAL INFORMATION', 'PATTERN']}
          onErrorsInSheetChange={setHasErrorsInSheet}
          uniqueFields={['CHECK TYPE NAME', 'ADDITIONAL INFORMATION']}
          fileName="template_checktype"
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

    onFailedCallback();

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
          ? ENDPOINTS.PARAMETERS.CHECK_TYPE.INDEX
          : ENDPOINTS.PARAMETERS.CHECK_TYPE.BY_ID(selectedCheckType.checkTypeId),
        method: isNew ? 'POST' : 'PUT',
        json: {
          ...getValues(),
        },
      },
      {
        onSettled: (_, error) => {
          if (error?.data) {
            const alreadyExists = error.data.error === 'CHECK_TYPE_EXISTS';

            const failedDuplicateKey = isNew
              ? 'texts.notifications.failed-to-create-duplicate'
              : 'texts.notifications.failed-to-edit-duplicate';

            const failedKey = isNew ? 'texts.notifications.failed-to-create' : 'texts.notifications.failed-to-edit';

            notification({
              variant: 'error',
              content: (
                <Trans
                  i18nKey={alreadyExists ? failedDuplicateKey : failedKey}
                  values={{ type: t('pages.parameters.check-type'), name: currentValues.checkTypeName }}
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
                  values={{ type: t('pages.parameters.check-type'), name: currentValues.checkTypeName }}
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

  const onClosed = () => {
    setLoading(false);
    setFilesToUpload([]);
    setOpen(false);
    reset();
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
              entity: 'CHECKTYPE',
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
      className={hasErrorsInSheet && activeTab === 'multiple' ? 'min-w-[559px]' : 'min-w-[489px]'}
      shouldReRender
      variant="windowWithNoOverflow"
      title={
        isNew ? t('pages.parameters.checkType.new-check-type-title') : t('pages.parameters.checkType.edit-check-type-title')
      }
      subTitle={t('pages.parameters.checkType.modal.subtitle')}
      open={open}
      setOpen={setOpen}
      onCancel={onClosed}
      onClose={onClosed}
      allowOnClose
      onOk={activeTab === 'single' ? onSubmit : onUpload}
      footerStyle={expandOnSelect && patternOptions.length > 0 ? 'pt-[110px]' : ''}
      okButtonContent={isNew ? t('pages.parameters.created') : t('pages.parameters.updated')}
      disableOnOkButton={activeTab === 'multiple' ? isEmpty(filesToUpload) || loading : isLoading}>
      {isNew ? (
        <Tabs
          tabButtonCustomClass={hasErrorsInSheet && activeTab === 'multiple' ? longTab() : undefined}
          onChange={setActiveTab}
          tabs={tabs}
          defaultValue="single"
          modal
        />
      ) : (
        tabs[0].content
      )}
    </Modal>
  );
}

export default CheckTypeParametersModal;
