import { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';

import { FormInput, FormPatternInput, Modal } from 'components';
import Search from 'components/search';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import ENDPOINTS from 'constants/endpoints';
import { useNotification, useReactMutate } from 'hooks';
import { isEqual } from 'utils';

import { CustomerParametersModalStyles } from '../customer/customer-parameters-styles';

import { schema } from './fleet-type-types';

import type { FleetTyperParametersFormState } from './fleet-type-types';
import type { SelectOption } from 'components';
import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { CustomerForFamilyFleet, CustomerForFleetType, UseState } from 'types';

type CustomerParametersModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: FleetTyperParametersFormState;
};

const { modalBody } = CustomerParametersModalStyles();

function FleetTypeModal(props: CustomerParametersModalProps) {
  const { open, setOpen, formState, invalidate } = props;
  const { isNew, values, selectedFleetType, patternOptions } = formState;
  const [newSelectedFleetType, setNewSelectedFleetType] = useState<SelectOption<CustomerForFleetType>>({
    name: selectedFleetType?.familyFleetName ?? '',
    value: selectedFleetType?.familyFleetId ?? '',
  });
  const [expandOnSelect, setExpandOnSelect] = useState(false);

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
        url: isNew
          ? ENDPOINTS.PARAMETERS.FLEET_TYPE.INDEX
          : ENDPOINTS.PARAMETERS.FLEET_TYPE.BY_ID(formState.selectedFleetType.fleetTypeId),
        method: isNew ? 'POST' : 'PUT',
        json: {
          ...getValues(),
          familyFleetId: newSelectedFleetType.value,
        },
      },
      {
        onSettled: (_, error) => {
          if (error?.data) {
            const alreadyExists = error.data.error === 'FLEET_TYPE_EXISTS';

            const failedDuplicateKey = isNew
              ? 'texts.notifications.failed-to-create-duplicate'
              : 'texts.notifications.failed-to-edit-duplicate';

            const failedKey = isNew ? 'texts.notifications.failed-to-create' : 'texts.notifications.failed-to-edit';

            notification({
              variant: 'error',
              content: (
                <Trans
                  i18nKey={alreadyExists ? failedDuplicateKey : failedKey}
                  values={{ type: t('pages.parameters.fleet-type'), name: currentValues.fleetTypeName }}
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
                  values={{ type: t('pages.parameters.fleet-type'), name: currentValues.fleetTypeName }}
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

  const onSelectChange = (option: SelectOption<CustomerForFamilyFleet>) => {
    const { name, data } = option;

    setNewSelectedFleetType({ value: data?.id || '', name });
  };

  return (
    <Modal
      shouldReRender
      variant="windowWithNoOverflow"
      title={isNew ? t('pages.parameters.new-fleet-type') : t('pages.parameters.edit-fleet-type')}
      subTitle={t('pages.parameters.fleet-type-modal-description')}
      open={open}
      setOpen={setOpen}
      onOk={onSubmit}
      onCancel={onClosed}
      onClose={onClosed}
      footerStyle={expandOnSelect && patternOptions.length > 0 ? 'pt-[60px]' : ''}
      okButtonContent={isNew ? t('pages.parameters.created') : t('pages.parameters.updated')}
      disableOnOkButton={isLoading}>
      <div className={modalBody()}>
        <Search.FamilyFleet
          label={t('pages.parameters.family-fleet-name')}
          controller={{ control, name: 'familyFleetName' }}
          onSelectOption={onSelectChange}
          value={newSelectedFleetType.value}
          keyValue="familyFleetName"
        />

        <FormInput
          label={t('pages.parameters.table-header-fleet-type-name')}
          controller={{ control, name: 'fleetTypeName' }}
          nowhitespaces
          uppercase
        />

        <FormPatternInput
          label={t('pages.parameters.table-header-pattern')}
          controller={{ control, name: 'patternId' }}
          options={patternOptions}
          onFocus={() => setExpandOnSelect(true)}
          onBlur={() => setExpandOnSelect(false)}
        />

        <FormInput label={t('pages.parameters.table-header-description')} controller={{ control, name: 'description' }} />
      </div>
    </Modal>
  );
}

export default FleetTypeModal;
