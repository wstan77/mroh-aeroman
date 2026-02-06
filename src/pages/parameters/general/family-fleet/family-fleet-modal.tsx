import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';

import { FormInput, FormSelect, Modal } from 'components';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import ENDPOINTS from 'constants/endpoints';
import { useNotification, useReactMutate } from 'hooks';
import { isEqual } from 'utils';

import { FamilyFleetModalStyles } from './family-fleet-styles';
import { schema } from './family-fleet-types';

import type { FamilyFleetFormState } from './family-fleet-types';
import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { UseState } from 'types';

type FamilyFleetModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: FamilyFleetFormState;
};

const { modalBody } = FamilyFleetModalStyles();

function FamilyFleetModal(props: FamilyFleetModalProps) {
  const { open, setOpen, formState, invalidate } = props;
  const { isNew, values, selectedFamilyFleetId } = formState;

  const { control, trigger, getValues, reset } = useForm({
    values,
    mode: 'onChange',
    resolver: zodResolver(schema),
  });

  const { t } = useTranslation();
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

    mutate(
      {
        url: isNew ? ENDPOINTS.PARAMETERS.FAMILY_FLEET.INDEX : ENDPOINTS.PARAMETERS.FAMILY_FLEET.BY_ID(selectedFamilyFleetId),
        method: isNew ? 'POST' : 'PUT',
        json: getValues(),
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
                  values={{ type: t('pages.parameters.family-fleet'), name: currentValues.familyFleetName }}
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
                  values={{ type: t('pages.parameters.family-fleet'), name: currentValues.familyFleetName }}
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
      shouldReRender
      variant="windowWithNoOverflow"
      title={isNew ? t('pages.parameters.new-family-fleet') : t('pages.parameters.edit-family-fleet')}
      subTitle={t('pages.parameters.create-family-fleet-modal-title')}
      open={open}
      setOpen={setOpen}
      onOk={onSubmit}
      onCancel={onClosed}
      onClose={onClosed}
      okButtonContent={isNew ? t('pages.parameters.created') : t('pages.parameters.updated')}
      disableOnOkButton={isLoading}>
      <div className={modalBody()}>
        <FormInput
          label={t('pages.parameters.table-header-aircraft-manufacturer')}
          controller={{ control, name: 'aircraftManufacturer' }}
          nowhitespaces
          uppercase
        />

        <FormInput
          label={t('pages.parameters.table-header-family-fleet-type')}
          controller={{ control, name: 'familyFleetName' }}
          nowhitespaces
          uppercase
        />

        <FormSelect
          options={[
            { name: t('pages.parameters.family-fleet-narrow-body'), value: 'NARROW BODY' },
            { name: t('pages.parameters.family-fleet-wide-body'), value: 'WIDE BODY' },
          ]}
          controller={{ control, name: 'bodyType' }}
          label={t('pages.parameters.table-header-body-type')}
        />
      </div>
    </Modal>
  );
}

export default FamilyFleetModal;
