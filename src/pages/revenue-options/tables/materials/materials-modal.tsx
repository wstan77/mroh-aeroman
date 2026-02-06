import { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { LuFileStack } from 'react-icons/lu';

import { FormCheckbox, FormDatePicker, FormInput, FormInputNumber, FormMonthPicker, Input, Modal } from 'components';
import Search from 'components/search';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { REVISIONS } from 'constants/endpoints';
import FORMATS from 'constants/formats';
import { useModal, useNotification, useReactMutate } from 'hooks';
import { isEmpty } from 'utils';

import { materialsSchema } from './materials-types';

import type { MaterialsModalProps, MaterialsSchema, MaterialsSubmitProps } from './materials-types';
import type { CheckTypeForParameters, RevenueOptionsParameter } from 'types';

function MaterialsModal(props: MaterialsModalProps) {
  const { open, setOpen, formState, invalidate, revision } = props;
  const { isNew, values, revisionId, selected } = formState;

  const [localValues, setLocalValues] = useState<Record<string, string | undefined>>({});
  const [checkTypeData, setCheckTypeData] = useState<CheckTypeForParameters>();

  const { t } = useTranslation();

  const { control, trigger, getValues, reset, watch, setError } = useForm<MaterialsSchema>({
    values,
    mode: 'onChange',
    resolver: zodResolver(materialsSchema),
  });

  const { mutate } = useReactMutate();
  const { notification } = useNotification();
  const { modal } = useModal();

  const checkTypeId = watch('checkTypeId');
  const isAssociatedToEvent = watch('isAssociatedToEvent');

  const onClosed = () => {
    setOpen(false);
    reset();
  };

  const onSubmit = async (args: MaterialsSubmitProps) => {
    const { onFailedCallback, onSuccessCallback, replace } = args;

    const isFormValid = await trigger();

    if (isAssociatedToEvent) {
      const dateIn = getValues('dateIn');
      const isValidRange = Array.isArray(dateIn) && dateIn.every((d) => d instanceof Date && !Number.isNaN(d.getTime()));
      const isValidDateIn = Array.isArray(dateIn) && dateIn.length > 0 && isValidRange;

      if (!isValidDateIn) {
        setError('dateIn', {
          type: 'manual',
          message: t('schemas.errors.required'),
        });

        args.onFailedCallback();

        return;
      }
    }

    if (!isFormValid) {
      onFailedCallback();

      return;
    }

    const {
      dateIn,
      registrationDate,
      airframeBillableLaborHours,
      airframeValue,
      backshopBillableLaborHours,
      backshopValue,
      componentsBillableLaborHours,
      componentsValue,
      ...restOfValues
    } = getValues();

    const missingIds = {
      customerId: isNew ? localValues.customerId : localValues.customerId || selected.customerId,
      aircraftId: isNew ? localValues.aircraftId : localValues.aircraftId || selected.aircraftId,
      checkTypeId: isNew ? localValues.checkTypeId : localValues.checkTypeId || selected.checkTypeId,
      lineId: isNew ? localValues.lineId : localValues.lineId || selected.lineId,
    };

    const rubrics = {} as RevenueOptionsParameter['rubrics'];

    if (airframeBillableLaborHours || airframeValue) {
      rubrics.airframe = {
        type: 'AIRFRAME_MATERIAL',
        value: Number(airframeValue || '0'),
        billableLaborHours: Number(airframeBillableLaborHours || '0'),
      };
    }

    if (backshopBillableLaborHours || backshopValue) {
      rubrics.backshop = {
        type: 'BACKSHOP_MATERIAL',
        value: Number(backshopValue || '0'),
        billableLaborHours: Number(backshopBillableLaborHours || '0'),
      };
    }

    if (componentsBillableLaborHours || componentsValue) {
      rubrics.components = {
        type: 'COMPONENTS_MATERIAL',
        value: Number(componentsValue || '0'),
        billableLaborHours: Number(componentsBillableLaborHours || '0'),
      };
    }

    mutate(
      {
        url: isNew
          ? REVISIONS.REVENUE_OPTIONS.PARAMETERS.BY_TYPE.INDEX('material')
          : REVISIONS.REVENUE_OPTIONS.PARAMETERS.BY_TYPE.BY_TYPE_AND_ID({ id: selected.id, type: 'material' }),
        method: isNew ? 'POST' : 'PUT',
        json: {
          ...restOfValues,
          ...missingIds,
          revisionId,
          dateIn:
            restOfValues.isAssociatedToEvent && dateIn?.[0]
              ? dayjs(dateIn[0]).format(FORMATS.DATE.YEAR_MONTH_DAY_DASH)
              : undefined,
          dateOut:
            restOfValues.isAssociatedToEvent && dateIn?.[1]
              ? dayjs(dateIn[1]).format(FORMATS.DATE.YEAR_MONTH_DAY_DASH)
              : undefined,
          registrationDate: dayjs(registrationDate).format(FORMATS.DATE.YEAR_MONTH_DAY_DASH),
          type: 'MATERIAL',
          rubrics: isEmpty(rubrics) ? undefined : rubrics,
          replace,
        },
      },
      {
        onSettled: (_, error) => {
          if (error) {
            if (error.data?.error === 'EXISTING_REVENUE') {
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
                      type: t('pages.revenue-options.sub-menu.materials'),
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
                    type: t('pages.revenue-options.sub-menu.materials'),
                    name: isNew ? t('texts.new-register') : t('texts.register'),
                  }}
                />
              ),
              autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
            });

            onSuccessCallback();
            invalidate();
            onClosed();
          }
        },
      },
    );
  };

  return (
    <Modal
      shouldReRender
      allowOnClose
      className="min-w-[710px]"
      variant="window"
      title={
        isNew
          ? t('pages.revenue-options.tables.material.modals.create-edit.title-create')
          : t('pages.revenue-options.tables.material.modals.create-edit.title-edit')
      }
      subTitle={
        isNew
          ? t('pages.revenue-options.tables.material.modals.create-edit.sub-title-create')
          : t('pages.revenue-options.tables.material.modals.create-edit.sub-title-edit')
      }
      open={open}
      setOpen={setOpen}
      onCancel={onClosed}
      onClose={onClosed}
      onOk={onSubmit}
      okButtonContent={
        isNew
          ? t('pages.revenue-options.tables.material.modals.create-edit.buttons.add-new')
          : t('pages.revenue-options.tables.material.modals.create-edit.buttons.update')
      }>
      <div className="flex flex-col gap-4">
        <div className="flex h-8 items-center text-left text-subheading-3">
          {t('pages.revenue-options.tables.material.modals.create-edit.texts.event-information')}
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <Search.CustomerCode
            label={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.customer')}
            placeholder={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.customer')}
            controller={{ control, name: 'customerId' }}
            onSelectOption={(option) => setLocalValues((prev) => ({ ...prev, customerId: option.data?.id }))}
          />

          <Search.CheckType
            label={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.check-type')}
            placeholder={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.check-type')}
            controller={{ control, name: 'checkTypeId' }}
            onSelectOption={(option) => {
              setCheckTypeData(option.data);
              setLocalValues((prev) => ({ ...prev, checkTypeId: option.value }));
            }}
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <Search.Aircraft
            label={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.aircraft')}
            placeholder={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.aircraft')}
            controller={{ control, name: 'aircraftId' }}
            onSelectOption={(option) => setLocalValues((prev) => ({ ...prev, aircraftId: option.value }))}
          />

          <Input
            label={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.additional-information')}
            placeholder={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.additional-information')}
            value={checkTypeId ? checkTypeData?.additionalInformation || selected.checkTypeAdditionalInfo : ''}
            disabled
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <Search.Line
            label={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.line')}
            placeholder={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.line')}
            controller={{ control, name: 'lineId' }}
            onSelectOption={(option) => setLocalValues((prev) => ({ ...prev, lineId: option.data?.id }))}
            opCoId={revision?.opCoId}
            revisionId={revisionId || ''}
          />

          <FormInput
            label={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.customer-line')}
            placeholder={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.customer-line')}
            controller={{ control, name: 'customerLine' }}
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormInput
            label={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.work-order')}
            placeholder={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.work-order')}
            controller={{ control, name: 'workOrder' }}
          />

          <div />
        </div>

        <div className="flex gap-4 px-2 [&>_div]:flex-1">
          <FormCheckbox
            label={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.is-associated-to-event')}
            placeholder={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.is-associated-to-event')}
            controller={{ control, name: 'isAssociatedToEvent' }}
          />

          <div />
        </div>

        <div className="flex h-8 items-center text-left text-subheading-3">
          {t('pages.revenue-options.tables.material.modals.create-edit.texts.event-dates')}
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          {isAssociatedToEvent ? (
            <FormDatePicker
              popoverProps={{
                zIndex: 350,
                withinPortal: false,
                position: 'bottom',
                middlewares: { flip: false, shift: false },
              }}
              label={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.event-duration')}
              placeholder={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.event-duration')}
              controller={{ control, name: 'dateIn' }}
              type="range"
              valueFormat={FORMATS.DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH}
            />
          ) : undefined}

          <FormMonthPicker
            popoverProps={{ zIndex: 350, withinPortal: false, position: 'bottom', middlewares: { flip: false, shift: false } }}
            label={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.registration-date')}
            placeholder={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.registration-date')}
            controller={{ control, name: 'registrationDate' }}
            valueFormat={FORMATS.DATE.MONTH_YEAR_TWO_DIGIT_DASH}
            className="max-w-[19.25rem]"
          />
        </div>

        <div className="flex h-8 items-center text-left text-subheading-3">
          {t('pages.revenue-options.tables.material.modals.create-edit.texts.labor')}
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormInputNumber
            label={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.blh-airframe')}
            placeholder={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.blh-airframe')}
            controller={{ control, name: 'airframeBillableLaborHours' }}
            decimals={6}
          />

          <FormInputNumber
            label={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.airframe-material')}
            placeholder={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.airframe-material')}
            controller={{ control, name: 'airframeValue' }}
            decimals={6}
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormInputNumber
            label={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.blh-backshop')}
            placeholder={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.blh-backshop')}
            controller={{ control, name: 'backshopBillableLaborHours' }}
            decimals={6}
          />

          <FormInputNumber
            label={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.backshop-material')}
            placeholder={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.backshop-material')}
            controller={{ control, name: 'backshopValue' }}
            decimals={6}
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormInputNumber
            label={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.blh-components')}
            placeholder={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.blh-components')}
            controller={{ control, name: 'componentsBillableLaborHours' }}
            decimals={6}
          />

          <FormInputNumber
            label={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.material-components')}
            placeholder={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.material-components')}
            controller={{ control, name: 'componentsValue' }}
            decimals={6}
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormInput
            label={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.comments')}
            placeholder={t('pages.revenue-options.tables.material.modals.create-edit.placeholders.comments')}
            controller={{ control, name: 'comment' }}
          />

          <div />
        </div>
      </div>
    </Modal>
  );
}

export default MaterialsModal;
