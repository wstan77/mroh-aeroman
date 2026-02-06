import { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { VscError } from 'react-icons/vsc';

import { FormColorInput, FormInput, FormSelect, Modal } from 'components';
import Search from 'components/search';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { PARAMETERS } from 'constants/endpoints';
import { useModal, useNotification, useReactMutate } from 'hooks';
import { isEqual } from 'utils';

import { lineSchema } from './line-type';

import type { LineFormState } from './line-type';
import type { SelectOption } from 'components';
import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { Hangar, UseState } from 'types';

type LineModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: LineFormState;
  revisionId: string;
};

function LineModal(props: LineModalProps) {
  const { open, setOpen, invalidate, formState, revisionId } = props;
  const { isNew, values, selectedLine } = formState;
  const [expandOnSelect, setExpandOnSelect] = useState(false);
  const { modal: deleteErrorModal } = useModal();

  const [hangarSelected, setHangarSelected] = useState<SelectOption<Hangar>>({
    name: selectedLine?.hangarName ?? '',
    value: selectedLine?.hangarId ?? '',
  });

  const { t } = useTranslation();
  const { notification } = useNotification();
  const { mutate, isLoading } = useReactMutate();

  const { control, reset, trigger, getValues, watch } = useForm({
    values,
    mode: 'onChange',
    resolver: zodResolver(lineSchema),
  });

  const color = watch('color');

  const onClose = () => {
    setOpen(false);
    setHangarSelected({ name: '', value: '' });
    reset();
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
          ? PARAMETERS.REVISIONS.BY_ID.LINE.LINES(revisionId)
          : PARAMETERS.REVISIONS.BY_ID.LINE.LINES_BY_LINE_ID(revisionId, selectedLine?.id || ''),
        method: isNew ? 'POST' : 'PUT',
        json: {
          ...currentValues,
          active: currentValues.active === 'Yes',
          color: currentValues.color || undefined,
          hangarId: isNew ? hangarSelected.value : hangarSelected.value || selectedLine?.hangarId,
        },
      },
      {
        onSettled: (_, error) => {
          const data = error?.data;

          if (error?.data) {
            const message = Array.isArray(data?.message) ? data?.message.join(' ') : (data?.message ?? '');
            const messageDetails = Array.isArray(data?.details) ? data?.details.join(' ') : (data?.details ?? '');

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

            if (/name already exists/i.test(messageDetails ?? '')) {
              deleteErrorModal({
                variant: 'info',
                logo: <VscError className="size-16 text-cardinal-700" />,
                title: t('texts.notifications.already-exists-failed-title'),
                subTitle: messageDetails,
                onOk: handleOk,
              });

              onSuccessCallback();

              return;
            }

            if (error.data.details) {
              let failedDuplicateKey:
                | 'texts.notifications.failed-to-create-duplicate'
                | 'texts.notifications.failed-to-edit-duplicate'
                | 'texts.notifications.failed-to-create-duplicate-order'
                | 'texts.notifications.failed-to-edit-duplicate-order';

              failedDuplicateKey = isNew
                ? 'texts.notifications.failed-to-create-duplicate'
                : 'texts.notifications.failed-to-edit-duplicate';

              const failedKey = isNew ? 'texts.notifications.failed-to-create' : 'texts.notifications.failed-to-edit';

              for (const message of error.data.details) {
                const isLineName = message.includes('Line with this name already exist');
                const isOrder = message.includes('Order value is already used');
                const alreadyExists = message.includes('already exists') || message.includes('already used by another');

                let type: string;
                let name: string;

                if (isLineName) {
                  type = t('pages.parameters.line.table.modal.line-placeholder');
                  name = currentValues.lineName;
                } else if (isOrder) {
                  type = t('pages.parameters.flags-parameter.modal.placeholders.order');
                  name = currentValues.order;

                  failedDuplicateKey = isNew
                    ? 'texts.notifications.failed-to-create-duplicate-order'
                    : 'texts.notifications.failed-to-edit-duplicate-order';
                } else {
                  type = t('pages.parameters.line.table.modal.line-code-placeholder');
                  name = currentValues.lineName;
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

            const failedKey = isNew ? 'texts.notifications.failed-to-create' : 'texts.notifications.failed-to-edit';

            notification({
              variant: 'error',
              content: (
                <Trans i18nKey={failedKey} values={{ type: t('pages.parameters.line.title'), name: currentValues.lineName }} />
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
                  values={{ type: t('pages.parameters.line.title'), name: currentValues.lineName }}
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

  const onHangarSelection = (option: SelectOption<Hangar>) => {
    setHangarSelected(option);
  };

  return (
    <Modal
      shouldReRender
      variant="windowWithNoOverflow"
      open={open}
      setOpen={setOpen}
      onClose={onClose}
      onCancel={onClose}
      onOk={onSubmit}
      okButtonContent={isNew ? t('pages.parameters.line.table.modal.create') : t('pages.parameters.line.table.modal.update')}
      title={isNew ? t('pages.parameters.line.table.modal.title') : t('pages.parameters.line.table.modal.edit-title')}
      subTitle={t('pages.parameters.line.table.modal.subtitle')}
      disableOnOkButton={isLoading}
      footerStyle={expandOnSelect ? 'mt-40' : ''}>
      <div className="flex flex-col gap-4">
        <Search.Hangar
          label={t('pages.parameters.event-sizing.hangar-name')}
          placeholder={t('pages.parameters.event-sizing.hangar-name')}
          revisionId={revisionId || ''}
          controller={{ control, name: 'hangarName' }}
          onSelectOption={onHangarSelection}
        />

        <FormInput
          label={t('pages.parameters.line.table.modal.line-code-placeholder')}
          controller={{ control, name: 'lineCode' }}
          nowhitespaces
          firstLetterCapitalized
        />

        <FormInput
          label={t('pages.parameters.line.table.modal.line-name-placeholder')}
          controller={{ control, name: 'lineName' }}
          nowhitespaces
          firstLetterCapitalized
        />

        <FormInput
          label={t('pages.parameters.line.table.modal.order-placeholder')}
          controller={{ control, name: 'order' }}
          type="number"
          noDecimals
        />

        <FormSelect
          label={t('pages.parameters.line.table.modal.active-placeholder')}
          controller={{ control, name: 'active' }}
          options={[
            { value: 'Yes', name: t('pages.parameters.yes') },
            { value: 'No', name: t('pages.parameters.no') },
          ]}
        />

        <FormColorInput
          placeholder={t('pages.parameters.table-header-color')}
          label={color ? 'Color' : undefined}
          controller={{ control, name: 'color' }}
          onFocus={() => setExpandOnSelect(true)}
          onBlur={() => setExpandOnSelect(false)}
          popoverProps={{ zIndex: 350, withinPortal: false }}
        />
      </div>
    </Modal>
  );
}

export default LineModal;
