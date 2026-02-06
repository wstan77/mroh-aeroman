import { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';

import { FormColorInput, FormInput, Modal } from 'components';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import ENDPOINTS from 'constants/endpoints';
import { useNotification, useReactMutate } from 'hooks';
import { isEqual } from 'utils';

import { CustomerParametersModalStyles } from './customer-parameters-styles';
import { schema } from './customer-parameters-types';

import type { CustomerParametersFormState } from './customer-parameters-types';
import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { UseState } from 'types';

type CustomerParametersModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: CustomerParametersFormState;
};

const { modalBody } = CustomerParametersModalStyles();

function CustomerParametersModal(props: CustomerParametersModalProps) {
  const { open, setOpen, formState, invalidate } = props;
  const { isNew, values, selectedCustomerParametersId } = formState;
  const [expandOnSelect, setExpandOnSelect] = useState(false);

  const { control, trigger, getValues, reset, watch } = useForm({
    values,
    mode: 'onChange',
    resolver: zodResolver(schema),
  });

  const color = watch('colorHex');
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
        url: isNew ? ENDPOINTS.PARAMETERS.CUSTOMERS.INDEX : ENDPOINTS.PARAMETERS.CUSTOMERS.BY_ID(selectedCustomerParametersId),
        method: isNew ? 'POST' : 'PUT',
        json: getValues(),
      },
      {
        onSettled: (_, error) => {
          if (error?.data) {
            const alreadyExists = error.data.error === 'CUSTOMER_EXISTS';

            const failedDuplicateKey = isNew
              ? 'texts.notifications.failed-to-create-duplicate'
              : 'texts.notifications.failed-to-edit-duplicate';

            const failedKey = isNew ? 'texts.notifications.failed-to-create' : 'texts.notifications.failed-to-edit';

            notification({
              variant: 'error',
              content: (
                <Trans
                  i18nKey={alreadyExists ? failedDuplicateKey : failedKey}
                  values={{ type: t('pages.parameters.customer'), name: currentValues.name }}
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
                  values={{ type: t('pages.parameters.customer'), name: currentValues.name }}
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
      title={isNew ? t('pages.parameters.new-customer') : t('pages.parameters.edit-customer')}
      subTitle={t('pages.parameters.create-modal-title')}
      open={open}
      setOpen={setOpen}
      onOk={onSubmit}
      onCancel={onClosed}
      onClose={onClosed}
      disableOnOkButton={isLoading}
      footerStyle={expandOnSelect ? 'mt-40' : ''}
      okButtonContent={isNew ? t('pages.parameters.created') : t('pages.parameters.updated')}>
      <div className={modalBody()}>
        <FormInput
          label={t('pages.parameters.table-header-customer-name')}
          controller={{ control, name: 'name' }}
          nowhitespaces
          uppercase
        />

        <FormInput
          label={t('pages.parameters.table-header-customer-code')}
          controller={{ control, name: 'code' }}
          nowhitespaces
          uppercase
        />

        <FormColorInput
          controller={{ control, name: 'colorHex' }}
          placeholder="Color"
          label={color ? 'Color' : undefined}
          onFocus={() => setExpandOnSelect(true)}
          onBlur={() => setExpandOnSelect(false)}
          popoverProps={{ zIndex: 350, withinPortal: false, position: 'bottom', middlewares: { flip: false, shift: false } }}
        />
      </div>
    </Modal>
  );
}

export default CustomerParametersModal;
