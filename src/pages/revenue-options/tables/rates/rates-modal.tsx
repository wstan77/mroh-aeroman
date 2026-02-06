import { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { t } from 'i18next';
import { useForm } from 'react-hook-form';
import { Trans } from 'react-i18next';
import { LuFileStack } from 'react-icons/lu';

import { FormInput, FormInputNumber, FormSelect, Modal } from 'components';
import FormYearPicker from 'components/react-hook-form/form-year-input';
import Search from 'components/search';
import Opco from 'components/select/opco';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { REVISIONS } from 'constants/endpoints';
import { useLockBackButton, useModal, useNotification, useReactMutate } from 'hooks';

import { rateSchema } from './rates-types';

import type { RateSchema, RatesModalProps, RatesSubmitProps } from './rates-types';

const LEVEL_OPTIONS = [
  { name: t('pages.revenue-options.tables.rates.modals.create-edit.fields.options.level-1'), value: '1' },
  { name: t('pages.revenue-options.tables.rates.modals.create-edit.fields.options.level-2'), value: '2' },
  { name: t('pages.revenue-options.tables.rates.modals.create-edit.fields.options.level-3'), value: '3' },
];

function RatesModal(props: RatesModalProps) {
  const { formState, open, setOpen, invalidate, opcoId } = props;
  const { isNew, values, revisionId, selected } = formState;
  const [localValues, setLocalValues] = useState<Record<string, string | undefined>>({});

  const { modal, isOpen } = useModal();
  const { mutate } = useReactMutate();
  const { notification } = useNotification();
  const { control, trigger, getValues, reset, watch } = useForm<RateSchema>({
    values: { ...values, opcoId: isNew ? opcoId : values.opcoId },
    mode: 'onChange',
    resolver: zodResolver(rateSchema),
  });
  const level = Number(watch('level'));
  const isLevel3 = level === 3;
  const isLevel2 = level === 2;

  const isAnyModalOpen = isOpen || open;

  useLockBackButton(isAnyModalOpen);

  const onClosed = () => {
    setOpen(false);
    setLocalValues({});
    reset();
  };

  const onSubmit = async (props: RatesSubmitProps) => {
    const { onFailedCallback, onSuccessCallback, replace } = props;
    const isFormValid = await trigger();

    if (!isFormValid) {
      onFailedCallback();

      return;
    }

    const { year, level, ...restOfValues } = getValues();
    const formattedYear = Number(dayjs(year).format('YYYY'));
    const parsedLevel = Number(level);

    const baseCustomerId = isNew ? localValues.customerId : localValues.customerId || selected.customerId;

    const fleetTypeId = isNew ? localValues.fleetTypeId : localValues.fleetTypeId || selected.fleetTypeId;

    const checkTypeId = isNew ? localValues.checkTypeId : localValues.checkTypeId || selected.checkTypeId;

    const missingIds = {
      customerId: baseCustomerId,
      fleetTypeId: parsedLevel === 2 ? fleetTypeId || '' : '',
      checkTypeId: parsedLevel === 3 ? checkTypeId || '' : '',
    };

    mutate(
      {
        url: isNew
          ? REVISIONS.BY_ID.REVENUE_OPTIONS.RATES.INDEX(revisionId)
          : REVISIONS.BY_ID.REVENUE_OPTIONS.RATES.BY_ID(revisionId, selected.id),
        method: isNew ? 'POST' : 'PUT',
        json: {
          ...restOfValues,
          ...missingIds,
          year: formattedYear,
          level: parsedLevel,
          replace,
        },
      },
      {
        onSettled: (_, error) => {
          if (error?.data) {
            if (error.data?.message.includes('Duplicate rate')) {
              modal({
                logo: <LuFileStack className="size-12 text-cardinal-700" />,
                variant: 'info',
                title: t('texts.modals.register-already-exists.title'),
                subTitle: t('texts.modals.register-already-exists.sub-title'),
                content: t('texts.modals.register-already-exists.content'),
                okButtonContent: t('texts.modals.register-already-exists.buttons.ok'),
                onCancel: () => undefined,
                onOk: (okProps) => {
                  onSubmit({ ...okProps, replace: true });
                },
              });
            } else {
              notification({
                variant: 'error',
                content: (
                  <Trans
                    i18nKey={isNew ? 'texts.notifications.failed-to-create' : 'texts.notifications.failed-to-edit'}
                    values={{
                      type: t('pages.revenue-options.sub-menu.rates'),
                      name: isNew ? t('texts.new-register') : t('texts.register'),
                    }}
                  />
                ),
                autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
              });
            }

            onFailedCallback();
          } else {
            notification({
              variant: 'success',
              content: (
                <Trans
                  i18nKey={isNew ? 'texts.notifications.created-successfully' : 'texts.notifications.updated-successfully'}
                  values={{
                    type: t('pages.revenue-options.sub-menu.rates'),
                    name: isNew ? t('texts.new-register') : t('texts.register'),
                  }}
                />
              ),
              autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
            });

            onSuccessCallback();
            invalidate();
            setLocalValues({});

            if (replace) {
              onClosed();
            }
          }
        },
      },
    );
  };

  return (
    <Modal
      shouldReRender
      className="min-w-[710px]"
      allowOnClose
      variant="window"
      title={
        isNew
          ? t('pages.revenue-options.tables.rates.modals.create-edit.add-new-rate-title')
          : t('pages.revenue-options.tables.rates.modals.create-edit.edit-rate-title')
      }
      subTitle={
        isNew
          ? t('pages.revenue-options.tables.rates.modals.create-edit.add-new-rate-subtitle')
          : t('pages.revenue-options.tables.rates.modals.create-edit.edit-rate-subtitle')
      }
      open={open}
      setOpen={setOpen}
      onCancel={onClosed}
      onClose={onClosed}
      onOk={onSubmit}
      okButtonContent={isNew ? t('pages.revenue-options.tables.rates.modals.create-edit.add-new') : t('utils.common.update')}>
      <div className="flex flex-col gap-4">
        <div className="flex h-8 items-center text-left text-subheading-3">
          {t('pages.revenue-options.tables.rates.modals.create-edit.texts.rate-configuration')}
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormSelect
            controller={{ control, name: 'level' }}
            label={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.level')}
            placeholder={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.level')}
            options={LEVEL_OPTIONS}
          />

          <Opco
            disabled
            controller={{ control, name: 'opcoId' }}
            label={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.opco')}
            placeholder={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.opco')}
          />
        </div>

        <div className="flex items-center gap-4 [&>_div]:flex-1">
          <FormYearPicker
            label={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.year')}
            placeholder={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.year')}
            controller={{ control, name: 'year' }}
            popoverProps={{ zIndex: 350, withinPortal: false }}
          />

          <Search.CustomerCode
            label={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.search-customer')}
            placeholder={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.search-customer')}
            controller={{ control, name: 'customerId' }}
            className="[&_input]:h-6"
            onSelectOption={(option) => setLocalValues((prev) => ({ ...prev, customerId: option.data?.id }))}
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          {isLevel2 ? (
            <Search.FleetType
              label={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.search-fleet-type')}
              placeholder={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.search-fleet-type')}
              controller={{ control, name: 'fleetTypeId' }}
              onSelectOption={(option) => {
                setLocalValues((prev) => ({ ...prev, fleetTypeId: option.value }));
              }}
            />
          ) : null}

          {isLevel3 ? (
            <Search.CheckType
              label={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.search-check-type')}
              placeholder={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.search-check-type')}
              controller={{ control, name: 'checkTypeId' }}
              onSelectOption={(option) => {
                setLocalValues((prev) => ({ ...prev, checkTypeId: option.value }));
              }}
            />
          ) : null}

          <div />
        </div>

        <div className="flex h-8 items-center text-left text-subheading-3">
          {t('pages.revenue-options.tables.rates.modals.create-edit.texts.rates')}
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormInputNumber
            label={t('pages.revenue-options.tables.rates.columns.airframe-rate')}
            placeholder={t('pages.revenue-options.tables.rates.columns.airframe-rate')}
            controller={{ control, name: 'airframeRate' }}
            decimals={6}
          />

          <FormInputNumber
            label={t('pages.revenue-options.tables.rates.columns.backshop-rate')}
            placeholder={t('pages.revenue-options.tables.rates.columns.backshop-rate')}
            controller={{ control, name: 'backshopRate' }}
            decimals={6}
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormInputNumber
            label={t('pages.revenue-options.tables.rates.columns.engineering-rate')}
            placeholder={t('pages.revenue-options.tables.rates.columns.engineering-rate')}
            controller={{ control, name: 'engineeringRate' }}
            decimals={6}
          />

          <FormInputNumber
            label={t('pages.revenue-options.tables.rates.columns.interior-rate')}
            placeholder={t('pages.revenue-options.tables.rates.columns.interior-rate')}
            controller={{ control, name: 'interiorsRate' }}
            decimals={6}
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormInputNumber
            label={t('pages.revenue-options.tables.rates.columns.ndt-rate')}
            placeholder={t('pages.revenue-options.tables.rates.columns.ndt-rate')}
            controller={{ control, name: 'ndtRate' }}
            decimals={6}
          />

          <FormInputNumber
            label={t('pages.revenue-options.tables.rates.columns.components-rate')}
            placeholder={t('pages.revenue-options.tables.rates.columns.components-rate')}
            controller={{ control, name: 'componentsRate' }}
            decimals={6}
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormInputNumber
            label={t('pages.revenue-options.tables.rates.columns.paint-rate')}
            placeholder={t('pages.revenue-options.tables.rates.columns.paint-rate')}
            controller={{ control, name: 'paintRate' }}
            decimals={6}
          />

          <FormInput
            label={t('pages.revenue-options.tables.rates.columns.comments')}
            placeholder={t('pages.revenue-options.tables.rates.columns.comments')}
            controller={{ control, name: 'comments' }}
          />
        </div>
      </div>
    </Modal>
  );
}

export default RatesModal;
