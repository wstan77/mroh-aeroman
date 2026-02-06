import { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';

import { FormInputNumber, Modal } from 'components';
import { FormMonthPicker } from 'components/react-hook-form/form-month-picker';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import ENDPOINTS from 'constants/endpoints';
import { useNotification, useReactMutate } from 'hooks';
import { revisionsStore } from 'store';
import { hasChanges } from 'utils';

import { heatMapSchema } from './heat-map-types';

import type { HeatMapFormState, HeatMapSchema } from './heat-map-types';
import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { UseState } from 'types';

type HeatMapModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: HeatMapFormState;
};

function HeatMapModal(props: HeatMapModalProps) {
  const { open, setOpen, formState, invalidate } = props;
  const { isNew, values, selectedHeatMap } = formState;
  const [expandOnSelect, setExpandOnSelect] = useState(false);

  const { selectedRevisionId } = revisionsStore.getState();

  const { t } = useTranslation();

  const { control, trigger, getValues, reset } = useForm<HeatMapSchema>({
    values,
    mode: 'onChange',
    resolver: zodResolver(heatMapSchema),
  });

  const { mutate, isLoading } = useReactMutate();

  const { notification } = useNotification();

  const onSubmit = async ({ onFailedCallback, onSuccessCallback }: ModalOnOkProps) => {
    const isFormValid = await trigger();

    if (!isFormValid) {
      onFailedCallback();

      return;
    }

    onFailedCallback();

    const currentValues = getValues();

    if (!hasChanges<HeatMapFormState['values']>(values, currentValues)) {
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
        url: isNew ? ENDPOINTS.PARAMETERS.HEAT_MAP.DATA : ENDPOINTS.PARAMETERS.HEAT_MAP.BY_ID(selectedHeatMap.id),
        method: isNew ? 'POST' : 'PUT',
        json: {
          monthYear: getValues().monthYear,
          maximumCapacity: Number(getValues().maximumCapacity),
          revisionId: selectedRevisionId,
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
                  values={{
                    type: t('pages.parameters.heat-map'),
                    name: currentValues.maximumCapacity,
                  }}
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
                  values={{ type: t('pages.parameters.heat-map'), name: currentValues.maximumCapacity }}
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
      footerStyle={expandOnSelect ? 'pt-40' : ''}
      variant="windowWithNoOverflow"
      title={
        isNew ? t('pages.parameters.heat-map-modal.new-heat-map-title') : t('pages.parameters.heat-map-modal.edit-hangar-title')
      }
      subTitle={t('pages.parameters.heat-map-modal.subtitle')}
      open={open}
      setOpen={setOpen}
      onCancel={onClosed}
      onClose={onClosed}
      onOk={onSubmit}
      okButtonContent={isNew ? t('pages.parameters.created') : t('pages.parameters.updated')}
      disableOnOkButton={isLoading}>
      <div className="flex flex-col gap-3">
        <FormInputNumber
          label={t('pages.parameters.table-header-heat-map-maximum-capacity-name')}
          allowDecimals
          decimals={2}
          controller={{ control, name: 'maximumCapacity' }}
        />

        <FormMonthPicker
          label={t('pages.parameters.table-header-heat-map-month-year-name')}
          controller={{ control, name: 'monthYear' }}
          clearable
          popoverProps={{
            zIndex: 350,
            withinPortal: false,
            position: 'bottom-start',
            onOpen: () => setExpandOnSelect(true),
            onClose: () => setExpandOnSelect(false),
          }}
        />
      </div>
    </Modal>
  );
}

export default HeatMapModal;
