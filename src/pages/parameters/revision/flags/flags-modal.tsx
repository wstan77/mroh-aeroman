import { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from '@mantine/core';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { FormInput, FormSelect, Modal } from 'components';
import Search from 'components/search';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { REVISIONS } from 'constants/endpoints';
import { useNotification, useReactMutate } from 'hooks';

import { flagsSchema } from './flags-types';

import type { FlagsFormState } from './flags-types';
import type { SelectOption } from 'components';
import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { Icon, UseState } from 'types';

type FlagsModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: FlagsFormState;
  areIconsLoading?: boolean;
  iconOptions: SelectOption<Icon>[];
};

function FlagsModal(props: FlagsModalProps) {
  const { open, setOpen, invalidate, formState, areIconsLoading, iconOptions } = props;
  const { isNew, values, selectedFlag } = formState;
  const [selectedIcon, setSelectedIcon] = useState<SelectOption<Icon>>({
    name: selectedFlag?.icon.iconName ?? '',
    value: selectedFlag?.icon.iconName ?? '',
    data: selectedFlag?.icon,
    meta: {
      optionStartAdornment: (
        <Image className="size-10 object-cover" src={selectedFlag?.icon.iconUrl} alt={selectedFlag?.icon.iconName} />
      ),
    },
  });

  const editIcon: SelectOption<Icon> = {
    name: selectedFlag?.icon.iconName ?? '',
    value: selectedFlag?.icon.iconName ?? '',
    data: selectedFlag?.icon,
    meta: {
      optionStartAdornment: (
        <Image className="size-10 object-cover" src={selectedFlag?.icon.iconUrl} alt={selectedFlag?.icon.iconName} />
      ),
    },
  };

  const { revisionId } = useParams();

  const { t } = useTranslation();
  const { mutate, isLoading } = useReactMutate();
  const { notification } = useNotification();

  const { control, trigger, getValues, reset } = useForm({
    values,
    mode: 'onChange',
    resolver: zodResolver(flagsSchema),
  });

  const onClose = () => {
    setOpen(false);
    reset();
  };

  const onSubmit = async ({ onFailedCallback, onSuccessCallback }: ModalOnOkProps) => {
    const isFormValid = await trigger();

    if (!isFormValid) {
      onFailedCallback();

      return;
    }

    const { flagOrder, description, flagName, flagStatus, icon } = getValues();

    mutate(
      {
        url: REVISIONS.BY_ID.FLAGS.DATA(revisionId ?? ''),
        method: isNew ? 'POST' : 'PUT',
        json: {
          flagOrder,
          flagName,
          description,
          flagStatus,
          icon,
          id: isNew ? undefined : selectedFlag?.id,
        },
      },
      {
        onSettled: (_, error) => {
          if (error?.data) {
            const alreadyExists = error.data.message?.includes('already exists');

            if (error.data.details) {
              const failedDuplicateKey = isNew
                ? 'texts.notifications.failed-to-create-duplicate'
                : 'texts.notifications.failed-to-edit-duplicate';

              const failedKey = isNew ? 'texts.notifications.failed-to-create' : 'texts.notifications.failed-to-edit';

              for (const message of error.data.details) {
                const isFlag = message.includes('flag with the same name');
                const isOrder = message.includes('flag with the same order');
                const alreadyExists = message.includes('already exists');

                let type: string;
                let name: string;

                if (isFlag) {
                  type = t('pages.parameters.flags-parameter.title');
                  name = flagName;
                } else if (isOrder) {
                  type = t('pages.parameters.flags-parameter.modal.placeholders.order');
                  name = flagOrder;
                } else {
                  type = t('pages.parameters.flags-parameter.modal.placeholders.icon');
                  name = icon;
                }

                notification({
                  variant: 'error',
                  content: (
                    <Trans i18nKey={alreadyExists ? failedDuplicateKey : failedKey} values={{ type, name }}>
                      {message}
                    </Trans>
                  ),
                  autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
                });
              }

              return onFailedCallback();
            }

            const failedDuplicateKey = isNew
              ? 'texts.notifications.failed-to-create-duplicate'
              : 'texts.notifications.failed-to-edit-duplicate';

            const failedKey = isNew ? 'texts.notifications.failed-to-create' : 'texts.notifications.failed-to-edit';

            notification({
              variant: 'error',
              content: (
                <Trans
                  i18nKey={alreadyExists ? failedDuplicateKey : failedKey}
                  values={{ type: t('pages.parameters.flags-parameter.title'), name: flagName }}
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
                    type: 'Flags',
                    name: flagName,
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

  return (
    <Modal
      shouldReRender
      open={open}
      title={isNew ? t('pages.parameters.flags-parameter.modal.title') : t('pages.parameters.flags-parameter.modal.edit-title')}
      subTitle={
        isNew ? t('pages.parameters.flags-parameter.modal.subtitle') : t('pages.parameters.flags-parameter.modal.edit-subtitle')
      }
      onOk={onSubmit}
      onCancel={onClose}
      onClose={onClose}
      okButtonContent={
        isNew ? t('pages.parameters.flags-parameter.modal.create') : t('pages.parameters.flags-parameter.modal.updated')
      }
      disableOnOkButton={isLoading}>
      <div className="flex w-[400px] flex-col gap-3">
        <FormInput
          type="number"
          placeholder={t('pages.parameters.flags-parameter.modal.placeholders.order')}
          label={t('pages.parameters.flags-parameter.modal.placeholders.order')}
          controller={{ control, name: 'flagOrder' }}
        />

        <FormInput
          controller={{ control, name: 'flagName' }}
          label={t('pages.parameters.flags-parameter.modal.placeholders.flag-name')}
          firstLetterCapitalized
          nowhitespaces
        />

        <FormInput
          controller={{ control, name: 'description' }}
          label={t('pages.parameters.flags-parameter.modal.placeholders.description')}
        />

        <FormSelect
          controller={{ control, name: 'flagStatus' }}
          options={[
            { name: 'Active', value: 'ACTIVE' },
            { name: ' Inactive ', value: 'INACTIVE' },
          ]}
          placeholder={t('utils.placeholders.active')}
          label={t('pages.parameters.flags-parameter.modal.placeholders.status')}
        />

        <Search.IconList
          label={t('pages.parameters.flags-parameter.modal.placeholders.icon')}
          placeholder={t('pages.parameters.flags-parameter.modal.placeholders.icon')}
          options={isNew ? iconOptions : [editIcon, ...iconOptions]}
          loading={areIconsLoading}
          selectedOption={selectedIcon}
          onSelectOption={setSelectedIcon}
          controller={{ control, name: 'icon' }}
        />
      </div>
    </Modal>
  );
}

export default FlagsModal;
