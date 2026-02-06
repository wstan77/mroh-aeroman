import { useEffect } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';

import { FormInput, FormInputNumber, Modal } from 'components';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import ENDPOINTS from 'constants/endpoints';
import { useNotification, useReactMutate } from 'hooks';
import { isEqual } from 'utils';

import { CustomerParametersModalStyles } from '../customer/customer-parameters-styles';

import { schema } from './category-types';

import type { CategoryParametersFormState } from './category-types';
import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { UseState } from 'types';

type CategoryModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: CategoryParametersFormState;
};

const { modalBody } = CustomerParametersModalStyles();

function CategoryModal(props: CategoryModalProps) {
  const { open, setOpen, formState, invalidate } = props;
  const { isNew, values } = formState;

  const { control, trigger, getValues, reset, watch } = useForm({
    values,
    mode: 'all',
    resolver: zodResolver(schema),
  });

  const { t } = useTranslation();
  const { mutate, isLoading } = useReactMutate();
  const { notification } = useNotification();
  const initialProbability = watch('initialProbability');
  const endProbability = watch('endProbability');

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
          ? ENDPOINTS.PARAMETERS.CATEGORY.INDEX
          : ENDPOINTS.PARAMETERS.CATEGORY.BY_ID(formState.selectedCategory.categoryId),
        method: isNew ? 'POST' : 'PUT',
        json: {
          ...getValues(),
          endProbability: Number.parseFloat(`${getValues().endProbability}`),
          initialProbability: Number.parseFloat(`${getValues().initialProbability}`),
        },
      },
      {
        onSettled: (_, error) => {
          if (error?.data) {
            const alreadyExists = error.data.message?.includes('already exists');
            const overlapExist = error.data.message?.includes('overlaps');

            if (overlapExist) {
              notification({
                variant: 'error',
                content: error.data.message,
                autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
              });

              onFailedCallback();

              return;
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
                  values={{ type: t('pages.parameters.category'), name: currentValues.categoryName }}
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
                  values={{ type: t('pages.parameters.category'), name: currentValues.categoryName }}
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

  useEffect(() => {
    if (initialProbability !== null) {
      trigger('endProbability');
    }
  }, [initialProbability, trigger]);

  useEffect(() => {
    if (endProbability !== null) {
      trigger('initialProbability');
    }
  }, [endProbability, trigger]);

  return (
    <Modal
      shouldReRender
      variant="window"
      title={isNew ? t('pages.parameters.new-category') : t('pages.parameters.edit-category')}
      subTitle={t('pages.parameters.category-modal-description')}
      open={open}
      setOpen={setOpen}
      onOk={onSubmit}
      onCancel={onClosed}
      onClose={onClosed}
      okButtonContent={isNew ? t('pages.parameters.created') : t('pages.parameters.updated')}
      disableOnOkButton={isLoading}>
      <div className={modalBody()}>
        <FormInput
          label={t('pages.parameters.category-input-name')}
          controller={{ control, name: 'categoryName' }}
          nowhitespaces
          firstLetterCapitalized
        />

        <FormInputNumber
          label={t('pages.parameters.category-input-initial-probability')}
          controller={{ control, name: 'initialProbability' }}
          allowDecimals
        />

        <FormInputNumber
          label={t('pages.parameters.category-input-end-probability')}
          controller={{ control, name: 'endProbability' }}
          allowDecimals
        />
      </div>
    </Modal>
  );
}

export default CategoryModal;
