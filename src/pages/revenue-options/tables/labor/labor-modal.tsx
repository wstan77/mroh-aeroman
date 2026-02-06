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

import { laborSchema } from './labor-types';

import type { LaborSchema, LaborsModalProps, LaborSubmitProps } from './labor-types';
import type { CheckTypeForParameters, RevenueOptionsParameter } from 'types';

function LaborModal(props: LaborsModalProps) {
  const { open, setOpen, formState, invalidate, revision } = props;
  const { isNew, values, revisionId, selected } = formState;

  const [localValues, setLocalValues] = useState<Record<string, string | undefined>>({});
  const [checkTypeData, setCheckTypeData] = useState<CheckTypeForParameters>();

  const { t } = useTranslation();

  const { control, trigger, getValues, reset, watch, setError } = useForm<LaborSchema>({
    values,
    mode: 'onChange',
    resolver: zodResolver(laborSchema),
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

  const onSubmit = async (args: LaborSubmitProps) => {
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
      engineeringBillableLaborHours,
      engineeringValue,
      ndtBillableLaborHours,
      ndtValue,
      interiorsBillableLaborHours,
      interiorsValue,
      componentsBillableLaborHours,
      componentsValue,
      paintBillableLaborHours,
      paintValue,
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
        type: 'AIRFRAME_LABOR',
        value: Number(airframeValue || '0'),
        billableLaborHours: Number(airframeBillableLaborHours || '0'),
      };
    }

    if (backshopBillableLaborHours || backshopValue) {
      rubrics.backshop = {
        type: 'BACKSHOP_LABOR',
        value: Number(backshopValue || '0'),
        billableLaborHours: Number(backshopBillableLaborHours || '0'),
      };
    }

    if (engineeringBillableLaborHours || engineeringValue) {
      rubrics.engineering = {
        type: 'ENGINEERING_LABOR',
        value: Number(engineeringValue || '0'),
        billableLaborHours: Number(engineeringBillableLaborHours || '0'),
      };
    }

    if (ndtBillableLaborHours || ndtValue) {
      rubrics.nonDestructiveTest = {
        type: 'NON_DESTRUCTIVE_TEST_LABOR',
        value: Number(ndtValue || '0'),
        billableLaborHours: Number(ndtBillableLaborHours || '0'),
      };
    }

    if (interiorsBillableLaborHours || interiorsValue) {
      rubrics.interiors = {
        type: 'INTERIORS_LABOR',
        value: Number(interiorsValue || '0'),
        billableLaborHours: Number(interiorsBillableLaborHours || '0'),
      };
    }

    if (componentsBillableLaborHours || componentsValue) {
      rubrics.components = {
        type: 'COMPONENTS_LABOR',
        value: Number(componentsValue || '0'),
        billableLaborHours: Number(componentsBillableLaborHours || '0'),
      };
    }

    if (paintBillableLaborHours || paintValue) {
      rubrics.paint = {
        type: 'PAINT_LABOR',
        value: Number(paintValue || '0'),
        billableLaborHours: Number(paintBillableLaborHours || '0'),
      };
    }

    mutate(
      {
        url: isNew
          ? REVISIONS.REVENUE_OPTIONS.PARAMETERS.BY_TYPE.INDEX('labor')
          : REVISIONS.REVENUE_OPTIONS.PARAMETERS.BY_TYPE.BY_TYPE_AND_ID({ id: selected.id, type: 'labor' }),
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
          type: 'LABOR',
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
                      type: t('pages.revenue-options.sub-menu.labor'),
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
                    type: t('pages.revenue-options.sub-menu.labor'),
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
          ? t('pages.revenue-options.tables.labor.modals.create-edit.title-create')
          : t('pages.revenue-options.tables.labor.modals.create-edit.title-edit')
      }
      subTitle={
        isNew
          ? t('pages.revenue-options.tables.labor.modals.create-edit.sub-title-create')
          : t('pages.revenue-options.tables.labor.modals.create-edit.sub-title-edit')
      }
      open={open}
      setOpen={setOpen}
      onCancel={onClosed}
      onClose={onClosed}
      onOk={onSubmit}
      okButtonContent={
        isNew
          ? t('pages.revenue-options.tables.labor.modals.create-edit.buttons.add-new')
          : t('pages.revenue-options.tables.labor.modals.create-edit.buttons.update')
      }>
      <div className="flex flex-col gap-4">
        <div className="flex h-8 items-center text-left text-subheading-3">
          {t('pages.revenue-options.tables.labor.modals.create-edit.texts.event-information')}
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <Search.CustomerCode
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.customer')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.customer')}
            controller={{ control, name: 'customerId' }}
            onSelectOption={(option) => setLocalValues((prev) => ({ ...prev, customerId: option.data?.id }))}
          />

          <Search.CheckType
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.check-type')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.check-type')}
            controller={{ control, name: 'checkTypeId' }}
            onSelectOption={(option) => {
              setCheckTypeData(option.data);
              setLocalValues((prev) => ({ ...prev, checkTypeId: option.value }));
            }}
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <Search.Aircraft
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.aircraft')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.aircraft')}
            controller={{ control, name: 'aircraftId' }}
            onSelectOption={(option) => setLocalValues((prev) => ({ ...prev, aircraftId: option.value }))}
          />

          <Input
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.additional-information')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.additional-information')}
            value={checkTypeId ? checkTypeData?.additionalInformation || selected.checkTypeAdditionalInfo : ''}
            disabled
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <Search.Line
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.line')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.line')}
            controller={{ control, name: 'lineId' }}
            onSelectOption={(option) => setLocalValues((prev) => ({ ...prev, lineId: option.data?.id }))}
            opCoId={revision?.opCoId}
            revisionId={revisionId || ''}
          />

          <FormInput
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.customer-line')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.customer-line')}
            controller={{ control, name: 'customerLine' }}
          />
        </div>

        <div className="text-xx flex gap-4 [&>_div]:flex-1">
          <FormInput
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.work-order')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.work-order')}
            controller={{ control, name: 'workOrder' }}
          />

          <div />
        </div>

        <div className="flex gap-4 px-2 [&>_div]:flex-1">
          <FormCheckbox
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.is-associated-to-event')}
            controller={{ control, name: 'isAssociatedToEvent' }}
          />

          <div />
        </div>

        <div className="flex h-8 items-center text-left text-subheading-3">
          {t('pages.revenue-options.tables.labor.modals.create-edit.texts.event-dates')}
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
              placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.event-duration')}
              label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.event-duration')}
              controller={{ control, name: 'dateIn' }}
              type="range"
              valueFormat={FORMATS.DATE.DAY_MONTH_YEAR_TWO_DIGIT_DASH}
            />
          ) : undefined}

          <FormMonthPicker
            popoverProps={{ zIndex: 350, withinPortal: false, position: 'bottom', middlewares: { flip: false, shift: false } }}
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.registration-date')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.registration-date')}
            controller={{ control, name: 'registrationDate' }}
            valueFormat={FORMATS.DATE.MONTH_YEAR_TWO_DIGIT_DASH}
            className="max-w-[19.25rem]"
          />
        </div>

        <div className="flex h-8 items-center text-left text-subheading-3">
          {t('pages.revenue-options.tables.labor.modals.create-edit.texts.labor')}
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormInputNumber
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.blh-airframe')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.blh-airframe')}
            controller={{ control, name: 'airframeBillableLaborHours' }}
            decimals={6}
          />

          <FormInputNumber
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.airframe-cost')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.airframe-cost')}
            controller={{ control, name: 'airframeValue' }}
            decimals={6}
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormInputNumber
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.blh-backshop')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.blh-backshop')}
            controller={{ control, name: 'backshopBillableLaborHours' }}
            decimals={6}
          />

          <FormInputNumber
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.backshop-cost')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.backshop-cost')}
            controller={{ control, name: 'backshopValue' }}
            decimals={6}
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormInputNumber
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.blh-engineering')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.blh-engineering')}
            controller={{ control, name: 'engineeringBillableLaborHours' }}
            decimals={6}
          />

          <FormInputNumber
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.engineering-cost')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.engineering-cost')}
            controller={{ control, name: 'engineeringValue' }}
            decimals={6}
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormInputNumber
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.blh-ndt')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.blh-ndt')}
            controller={{ control, name: 'ndtBillableLaborHours' }}
            decimals={6}
          />

          <FormInputNumber
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.ndt-cost')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.ndt-cost')}
            controller={{ control, name: 'ndtValue' }}
            decimals={6}
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormInputNumber
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.blh-interiors')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.blh-interiors')}
            controller={{ control, name: 'interiorsBillableLaborHours' }}
            decimals={6}
          />

          <FormInputNumber
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.interiors-cost')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.interiors-cost')}
            controller={{ control, name: 'interiorsValue' }}
            decimals={6}
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormInputNumber
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.blh-components')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.blh-components')}
            controller={{ control, name: 'componentsBillableLaborHours' }}
            decimals={6}
          />

          <FormInputNumber
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.components-cost')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.components-cost')}
            controller={{ control, name: 'componentsValue' }}
            decimals={6}
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormInputNumber
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.blh-paint')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.blh-paint')}
            controller={{ control, name: 'paintBillableLaborHours' }}
            decimals={6}
          />

          <FormInputNumber
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.paint-cost')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.paint-cost')}
            controller={{ control, name: 'paintValue' }}
            decimals={6}
          />
        </div>

        <div className="flex gap-4 [&>_div]:flex-1">
          <FormInput
            placeholder={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.comments')}
            label={t('pages.revenue-options.tables.labor.modals.create-edit.placeholders.comments')}
            controller={{ control, name: 'comment' }}
          />

          <div />
        </div>
      </div>
    </Modal>
  );
}

export default LaborModal;
