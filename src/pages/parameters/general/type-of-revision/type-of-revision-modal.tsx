import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';

import { FormInput, Modal } from 'components';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { PARAMETERS } from 'constants/endpoints';
import { useNotification, useReactMutate } from 'hooks';
import { isEqual } from 'utils';

import { CustomerParametersModalStyles } from '../customer/customer-parameters-styles';

import { typeOfRevisionSchema } from './type-of-revision-types';

import type { TypeOfRevisionParametersFormState } from './type-of-revision-types';
import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { UseState } from 'types';

type CustomerParametersModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: TypeOfRevisionParametersFormState;
};

const { modalBody } = CustomerParametersModalStyles();

function TypeOfRevisionModal(props: CustomerParametersModalProps) {
  const { open, setOpen, formState, invalidate } = props;
  const { isNew, values } = formState;

  const { control, trigger, getValues, reset } = useForm({
    values,
    mode: 'onChange',
    resolver: zodResolver(typeOfRevisionSchema),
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

    const { revisionName } = getValues();

    mutate(
      {
        url: isNew ? PARAMETERS.TYPE_OF_REVISION.INDEX : PARAMETERS.TYPE_OF_REVISION.BY_ID(formState.selectedTypeOfRevisionId),
        method: isNew ? 'POST' : 'PUT',
        json: {
          ...getValues(),
        },
      },
      {
        onSettled: (_, error) => {
          if (error?.data) {
            const alreadyExists = error.data.error === 'TYPE_OF_REVISION_EXISTS';

            const failedDuplicateKey = isNew
              ? 'texts.notifications.failed-to-create-duplicate'
              : 'texts.notifications.failed-to-edit-duplicate';

            const failedKey = isNew ? 'texts.notifications.failed-to-create' : 'texts.notifications.failed-to-edit';

            notification({
              variant: 'error',
              content: (
                <Trans
                  i18nKey={alreadyExists ? failedDuplicateKey : failedKey}
                  values={{ type: t('pages.parameters.typeOfRevision'), name: revisionName }}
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
                  values={{ type: t('pages.parameters.typeOfRevision'), name: revisionName }}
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
      variant="window"
      title={
        isNew ? t('pages.parameters.type-of-revision-modal.new-title') : t('pages.parameters.type-of-revision-modal.edit-title')
      }
      subTitle={t('pages.parameters.type-of-revision-modal.subtitle')}
      open={open}
      setOpen={setOpen}
      onOk={onSubmit}
      onCancel={onClosed}
      onClose={onClosed}
      okButtonContent={isNew ? t('pages.parameters.created') : t('pages.parameters.updated')}
      disableOnOkButton={isLoading}>
      <div className={modalBody()}>
        <FormInput
          label={t('pages.parameters.table-header-type-of-revision-name')}
          controller={{ control, name: 'revisionName' }}
          nowhitespaces
          firstLetterCapitalized
        />

        <FormInput
          label={t('pages.parameters.type-of-revision-modal.form.description-placeholder')}
          controller={{ control, name: 'description' }}
        />
      </div>
    </Modal>
  );
}

export default TypeOfRevisionModal;
