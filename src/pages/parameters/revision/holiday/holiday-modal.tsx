import { useEffect, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { FormDatePicker, FormInput, FormInputNumber, FormSelect, Modal } from 'components';
import Search from 'components/search';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { REVISIONS } from 'constants/endpoints';
import { DATE } from 'constants/formats';
import { useNotification, useReactMutate } from 'hooks';
import { isEqual } from 'utils';

import { holidayInitialFormstate } from './holiday-data';
import { holidayEditSchema, holidaySchema } from './holiday-types';

import type { HolidayFormState } from './holiday-types';
import type { InputNumberProps, SelectOption } from 'components';
import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { CustomerForParameters, UseState } from 'types';

type HolidayModalProps = {
  open: boolean;
  setOpen: UseState<boolean>;
  invalidate: () => void;
  formState: HolidayFormState;
  setFormState: UseState<HolidayFormState>;
};

const defaultInputNumberProps: InputNumberProps = {
  maxLength: 3,
  decimals: 0,
  allowDecimals: false,
};

function HolidayModal(props: HolidayModalProps) {
  const { open, setOpen, invalidate, formState, setFormState } = props;
  const { isNew, values, selectedHoliday } = formState;
  const [customer, setCustomer] = useState<SelectOption<CustomerForParameters>>({
    name: selectedHoliday?.customerName ?? '',
    value: selectedHoliday?.customerId ?? '',
  });
  const { revisionId } = useParams();

  const { t } = useTranslation();
  const { mutate, isLoading } = useReactMutate();
  const { notification } = useNotification();

  const {
    control,
    trigger,
    getValues,
    reset,
    setValue,
    formState: rhfFormState,
  } = useForm({
    values,
    mode: 'all',
    resolver: zodResolver(isNew ? holidaySchema : holidayEditSchema),
  });

  const onClose = () => {
    setOpen(false);
    setCustomer({ name: '', value: '' });
    setFormState(holidayInitialFormstate);
    reset();
  };

  const onCustomerSelect = (option: SelectOption<CustomerForParameters>) => {
    if (option) {
      setCustomer(option);
      setValue('customerId', option.value);
      trigger('customerId');
    }
  };

  const onSubmit = async ({ onFailedCallback, onSuccessCallback }: ModalOnOkProps) => {
    const isFormValid = await trigger();

    if (!isFormValid) {
      onFailedCallback();

      return;
    }

    const currentValues = getValues();

    const currentValuesNew = currentValues as {
      active: string;
      dates: Date[];
      customerId: string;
      holidayName: string;
    };
    const currentValuesEdit = currentValues as {
      active: string;
      date: Date;
      customerId: string;
      holidayName: string;
    };

    if (isEqual({ ...values, customerId: selectedHoliday?.customerId || '' }, currentValuesEdit)) {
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
        url: isNew ? REVISIONS.HOLIDAY.DATA : REVISIONS.HOLIDAY.BY_ID(selectedHoliday.holidayId),
        method: isNew ? 'POST' : 'PUT',
        json: {
          revisionId,
          ...currentValues,
          dailyWorkAllocation: currentValues.dailyWorkAllocation || 0,
          dates: isNew ? [...currentValuesNew.dates.map((date) => dayjs(date).format(DATE.YEAR_MONTH_DAY_DASH))] : undefined,
          date: isNew ? undefined : dayjs(currentValuesEdit.date).format(DATE.YEAR_MONTH_DAY_DASH),
          active: currentValues.active === t('texts.yes'),
          customerId: customer.value,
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
                  values={{ type: t('pages.parameters.holiday.holiday'), name: currentValues.holidayName }}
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
                  values={{ type: t('pages.parameters.holiday.holiday'), name: currentValues.holidayName }}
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

  useEffect(() => {
    if (selectedHoliday) {
      setCustomer({
        name: selectedHoliday.customerName,
        value: selectedHoliday.customerId,
      });

      setValue('customerId', selectedHoliday.customerId);
    }
  }, [selectedHoliday, setValue]);

  return (
    <Modal
      shouldReRender
      open={open}
      title={isNew ? t('pages.parameters.holiday.modal.title') : t('pages.parameters.holiday.modal.title-edit')}
      subTitle={t('pages.parameters.holiday.modal.subtitle')}
      onOk={onSubmit}
      onCancel={onClose}
      onClose={onClose}
      okButtonContent={isNew ? t('pages.parameters.created') : t('pages.parameters.updated')}
      disableOnOkButton={isLoading}>
      <div className="flex w-[400px] flex-col gap-3">
        <Search.CustomerCode
          value={customer.name}
          onSelectOption={onCustomerSelect}
          placeholder={t('utils.placeholders.customer')}
          label={t('utils.placeholders.customer')}
          valueKey="id"
          error={Boolean(rhfFormState.errors.customerId)}
          helper={rhfFormState.errors.customerId ? rhfFormState.errors.customerId.message : ''}
        />

        <FormInput
          controller={{ control, name: 'holidayName' }}
          label={t('utils.placeholders.holiday-name')}
          nowhitespaces
          firstLetterCapitalized
        />

        <FormSelect
          controller={{ control, name: 'active' }}
          options={[
            { name: t('texts.yes'), value: t('texts.yes') },
            { name: t('texts.no'), value: t('texts.no') },
          ]}
          label={t('utils.placeholders.active')}
        />

        <FormInputNumber
          label={t('pages.parameters.holiday.table.headers.daily-work')}
          controller={{ control, name: 'dailyWorkAllocation' }}
          endMask="%"
          {...defaultInputNumberProps}
        />

        <FormDatePicker
          popoverProps={{ zIndex: 350, withinPortal: false }}
          clearable
          type={isNew ? 'multiple' : 'default'}
          controller={{ control, name: isNew ? 'dates' : 'date' }}
          placeholder={t('utils.placeholders.select-dates')}
          label={t('utils.placeholders.select-dates')}
        />
      </div>
    </Modal>
  );
}

export default HolidayModal;
