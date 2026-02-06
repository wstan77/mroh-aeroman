import { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';

import { FormColorInput, FormInput, FormSelect, Modal } from 'components';
import Search from 'components/search';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import ENDPOINTS from 'constants/endpoints';
import { useNotification, useReactMutate } from 'hooks';
import { isEqual } from 'utils';

import { hangarSchema } from './hangar-types';

import type { HangarFormState, HangarSchema } from './hangar-types';
import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { UseState } from 'types';

type HangarParametersModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: HangarFormState;
  revisionId: string;
};

function HangarParametersModal(props: HangarParametersModalProps) {
  const { open, setOpen, formState, invalidate, revisionId } = props;
  const { isNew, values, selectedHangar } = formState;
  const [expandOnSelect, setExpandOnSelect] = useState(false);

  const { t } = useTranslation();

  const { control, trigger, getValues, reset } = useForm<HangarSchema>({
    values,
    mode: 'onChange',
    resolver: zodResolver(hangarSchema),
  });

  const { mutate, isLoading } = useReactMutate();

  const { notification } = useNotification();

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

    const rawFleet = getValues('familyFleetIds') ?? [];

    const familyFleetIds = rawFleet.length === 0 ? null : rawFleet.map((item) => item.value);

    mutate(
      {
        url: ENDPOINTS.PARAMETERS.REVISIONS.BY_ID.HANGAR.INDEX(revisionId),
        method: isNew ? 'POST' : 'PUT',
        json: {
          ...getValues(),
          ...(!isNew ? { id: selectedHangar.id } : {}),
          overflow: getValues('overflow') === t('texts.yes'),
          active: getValues('active') === t('texts.yes'),
          familyFleetIds,
        },
      },
      {
        onSettled: (_, error) => {
          if (error?.data) {
            const alreadyExists = error.data.message?.includes('already exists');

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
                const isHangarName = message.includes('Hangar with this name already exists');
                const isOrder = message.includes('Order value is already assigned');
                const alreadyExists = message.includes('already exists') || message.includes('value is already assigned');

                let type: string;
                let name: string;

                if (isHangarName) {
                  type = t('pages.parameters.hangar');
                  name = currentValues.hangarName;
                } else if (isOrder) {
                  type = t('pages.parameters.flags-parameter.modal.placeholders.order');
                  name = currentValues.order;

                  failedDuplicateKey = isNew
                    ? 'texts.notifications.failed-to-create-duplicate-order'
                    : 'texts.notifications.failed-to-edit-duplicate-order';
                } else {
                  type = t('pages.parameters.hangar');
                  name = currentValues.hangarCode;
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
                  values={{ type: t('pages.parameters.hangar'), name: currentValues.hangarName }}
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
                  values={{ type: t('pages.parameters.hangar'), name: currentValues.hangarName }}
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
    setOpen(false);
    reset();
  };

  return (
    <Modal
      variant="windowWithNoOverflow"
      shouldReRender
      title={isNew ? t('pages.parameters.hangar-modal.new-hangar-title') : t('pages.parameters.hangar-modal.edit-hangar-title')}
      subTitle={t('pages.parameters.hangar-modal.subtitle')}
      open={open}
      setOpen={setOpen}
      onCancel={onClosed}
      onClose={onClosed}
      onOk={onSubmit}
      okButtonContent={isNew ? t('pages.parameters.created') : t('pages.parameters.updated')}
      disableOnOkButton={isLoading}
      footerStyle={expandOnSelect ? 'pt-40' : ''}>
      <div className="flex flex-col gap-3">
        <FormInput
          label={t('pages.parameters.table-header-hangar-code-name')}
          controller={{ control, name: 'hangarCode' }}
          nowhitespaces
          firstLetterCapitalized
        />

        <FormInput
          label={t('pages.parameters.table-header-hangar-name')}
          controller={{ control, name: 'hangarName' }}
          nowhitespaces
          firstLetterCapitalized
        />

        <FormInput
          type="number"
          label={t('pages.parameters.table-header-order-name')}
          placeholder={t('pages.parameters.table-header-order-name')}
          controller={{ control, name: 'order' }}
          noDecimals
        />

        <FormSelect
          controller={{ control, name: 'active' }}
          options={[
            { name: t('pages.parameters.yes'), value: t('pages.parameters.yes') },
            { name: t('pages.parameters.no'), value: t('pages.parameters.no') },
          ]}
          label={t('pages.parameters.table-header-active-name')}
        />

        <FormSelect
          controller={{
            control,
            name: 'overflow',
          }}
          options={[
            { name: t('pages.parameters.yes'), value: t('pages.parameters.yes') },
            { name: t('pages.parameters.no'), value: t('pages.parameters.no') },
          ]}
          label={t('pages.parameters.table-header-overflow-name')}
        />

        <FormColorInput
          controller={{ control, name: 'color' }}
          placeholder={t('pages.parameters.table-header-color-name')}
          label={t('pages.parameters.table-header-color-name')}
          onFocus={() => setExpandOnSelect(true)}
          onBlur={() => setExpandOnSelect(false)}
          popoverProps={{ zIndex: 350, withinPortal: false, position: 'bottom', middlewares: { flip: false, shift: false } }}
        />

        <Search.FamilyFleetMultiple
          label={t('pages.parameters.table-header-restricted-fleet-name')}
          controller={{ control, name: 'familyFleetIds' }}
          popoverProps={{ zIndex: 350, withinPortal: false, position: 'bottom', middlewares: { flip: false, shift: false } }}
        />
      </div>
    </Modal>
  );
}

export default HangarParametersModal;
