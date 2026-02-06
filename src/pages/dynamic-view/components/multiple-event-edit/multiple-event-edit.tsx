import { useEffect, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { t } from 'i18next';
import { useForm } from 'react-hook-form';
import { Trans } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { FormCheckbox, FormInput, FormInputNumber, Modal } from 'components';
import Collapse from 'components/collapse';
import Search from 'components/search';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import ENDPOINTS from 'constants/endpoints';
import { useNotification, useReactMutate } from 'hooks';

import CreateEventStyles from '../create-event/create-event-styles';

import { eventSchema } from './multiple-event-edit-schema';

import type { EventFormValues } from './multiple-event-edit-schema';
import type { InputNumberProps, ModalOnOkProps } from 'components';
import type { CalendarView } from 'render/calendar/calendar-view';
import type { UseState } from 'types/utils/utils';

// eslint-disable-next-line style/operator-linebreak
const { section, sectionRow, form, sectionTitle, modal, checkboxLabel, checkboxBody, ratesContainer, customsectionRow } =
  CreateEventStyles();

const defaultInputNumberProps: InputNumberProps = {
  maxLength: 15,
  decimals: 5,
};

const defaultInputNumberPropsTablet: InputNumberProps = {
  maxLength: 5,
  decimals: 0,
};

type MultipleEventForm = {
  eventIds: string[];
  open: boolean;
  setOpen: UseState<boolean>;
  calendar: CalendarView;
  sessionId?: string | null;
};

function MultipleEventEdit({ eventIds, open, setOpen, sessionId, calendar }: MultipleEventForm) {
  const [localValues, setLocalValues] = useState<Record<string, string | undefined>>({});

  const { mutate, isLoading } = useReactMutate();

  const { id: revisionId } = useParams();

  const { notification } = useNotification();

  const { control, trigger, setValue, getValues, watch } = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    mode: 'onChange',
  });

  const airframeBlhs = watch('airframe') || 0;
  const backshopBlhs = watch('backshop') || 0;
  const engineeringBlhs = watch('engineering') || 0;
  const interiorBlhs = watch('interior') || 0;
  const ndtBlhs = watch('ndt') || 0;
  const componentsBlhs = watch('components') || 0;
  const paintBlhs = watch('paint') || 0;

  useEffect(() => {
    const initialBLHS = Number(airframeBlhs) + Number(backshopBlhs) + Number(engineeringBlhs) + Number(interiorBlhs);
    const totalBLHs = initialBLHS + Number(ndtBlhs) + Number(componentsBlhs) + Number(paintBlhs);

    if (totalBLHs > 0) {
      setValue('totalBLHs', totalBLHs, { shouldDirty: true, shouldTouch: true, shouldValidate: true });
    }
  }, [airframeBlhs, backshopBlhs, componentsBlhs, engineeringBlhs, interiorBlhs, ndtBlhs, paintBlhs, setValue]);

  const displayNotificationMessage = (type: 'error' | 'success') => {
    // eslint-disable-next-line style/operator-linebreak
    const message =
      type === 'success' ? 'pages.dynamic-view.common.single-updated' : 'pages.dynamic-view.common.single-updated-failed';

    calendar.lanes.forEach((lane) => {
      lane.events.forEach((event) => {
        if (eventIds.includes(event.id)) {
          notification({
            variant: type,
            content: (
              <Trans
                i18nKey={message}
                values={{
                  count: `${event.event.customerCode} ${event.event.checkType} ${event.event.tailNumber}`,
                }}
              />
            ),
            autoCloseDuration: 12000,
          });
        }
      });
    });
  };

  const onOk = async ({ onFailedCallback, onSuccessCallback }: ModalOnOkProps) => {
    const isFormValid = await trigger();
    const currentValues = getValues();

    if (!isFormValid) {
      onFailedCallback();

      notification({
        variant: 'info',
        content: t('pages.dynamic-view.multiple-edit.form-error'),
        autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
      });

      return;
    }

    mutate(
      {
        url: ENDPOINTS.DYNAMIC_VIEW.BULK_UPDATE(revisionId || ''),
        method: 'POST',
        headers: {
          ...(sessionId ? { 'X-Session-ID': sessionId } : {}),
        },

        json: {
          eventIds,
          eventInformation: {
            customerId: localValues.customerId,
            checkTypeId: localValues.checkTypeId,
            patternId: currentValues.patterncheck ? localValues.patternId : undefined,
            CategoryId: localValues.categoryId,
            lineId: localValues.lineId,
            customerLine: currentValues.customerLine,
            tat: currentValues.tat,
          },
          blhs: {
            airframe: currentValues.airframe,
            backshop: currentValues.backshop,
            engineering: currentValues.engineering,
            interior: currentValues.interior,
            ndt: currentValues.ndt,
            components: currentValues.components,
            paint: currentValues.paint,
          },
          rates: {
            airframeRate: currentValues.airframeRate,
            backshopRate: currentValues.backshopRate,
            engineeringRate: currentValues.engineeringRate,
            interiorRate: currentValues.interiorRate,
            ndtRate: currentValues.ndtRate,
            componentsRate: currentValues.componentsRate,
            paintRate: currentValues.paintRate,
            airframeMaterialRate: currentValues.airframeMaterialRate,
            backshopMaterialRate: currentValues.backshopMaterialRate,
            componentMaterialRate: currentValues.componentMaterialRate,
            miscellaneousRate: currentValues.miscellaneousRate,
          },
        },
      },
      {
        onSettled: (response, error) => {
          if (error) {
            notification({
              variant: 'error',
              content: error.data?.message,
              autoCloseDuration: 12000,
            });
          } else if (response) {
            if (response.status === 204) {
              displayNotificationMessage('success');
              calendar.returnDraggable();
              onSuccessCallback();
            } else {
              displayNotificationMessage('error');
            }
          }
        },
      },
    );
  };

  const EventInformation = (
    <section className={section()}>
      <div className={customsectionRow()}>
        <Search.CustomerCode
          placeholder={t('pages.dynamic-view.multiple-edit.customer')}
          label={t('pages.dynamic-view.multiple-edit.customer')}
          controller={{ control, name: 'customerId' }}
          onSelectOption={(option) => setLocalValues((prev) => ({ ...prev, customerId: option.data?.id }))}
        />

        <Search.Category
          placeholder={t('pages.dynamic-view.multiple-edit.category-name')}
          label={t('pages.dynamic-view.multiple-edit.category-name')}
          controller={{ control, name: 'categoryId' }}
          onSelectOption={(option) => setLocalValues((prev) => ({ ...prev, categoryId: option.data?.categoryId }))}
        />

        <Search.Line
          revisionId={revisionId || ''}
          placeholder={t('pages.dynamic-view.multiple-edit.line')}
          label={t('pages.dynamic-view.multiple-edit.line')}
          controller={{ control, name: 'lineId' }}
          onSelectOption={(option) => setLocalValues((prev) => ({ ...prev, lineId: option.data?.id }))}
        />

        <FormInputNumber
          label={t('pages.dynamic-view.multiple-edit.tat')}
          placeholder={t('pages.dynamic-view.multiple-edit.tat')}
          controller={{ control, name: 'tat' }}
          {...defaultInputNumberPropsTablet}
        />
      </div>

      <div className={sectionRow()}>
        <FormCheckbox
          controller={{ control, name: 'patterncheck' }}
          defaultChecked
          label={t('pages.dynamic-view.multiple-edit.check')}
          classNames={{ label: checkboxLabel(), body: checkboxBody() }}
        />

        <Search.CheckType
          placeholder={t('pages.dynamic-view.multiple-edit.check-type')}
          label={t('pages.dynamic-view.multiple-edit.check-type')}
          controller={{ control, name: 'checkTypeId' }}
          onSelectOption={(option) => {
            setLocalValues((prev) => ({ ...prev, checkTypeId: option.data?.checkTypeId }));
            setLocalValues((prev) => ({ ...prev, patternId: option.data?.patternId || '' }));

            setValue('additionalInformation', option.data?.additionalInformation || '', {
              shouldDirty: true,
              shouldTouch: true,
              shouldValidate: true,
            });
          }}
        />

        <FormInput
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.additional-information')}
          label={t('pages.dynamic-view.create-modal.fields.placeholders.additional-information')}
          disabled
          controller={{ control, name: 'additionalInformation' }}
        />

        <FormInput
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.customer-line')}
          label={t('pages.dynamic-view.create-modal.fields.placeholders.customer-line')}
          controller={{ control, name: 'customerLine' }}
        />
      </div>
    </section>
  );

  const BLHAndRates = (
    <section className={section()}>
      <div className={sectionRow()}>
        <h3 className={sectionTitle()}>{t('pages.dynamic-view.create-modal.sections-titles.blhs')}</h3>

        <FormInputNumber
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.airframe')}
          label={t('pages.dynamic-view.create-modal.fields.placeholders.airframe')}
          controller={{ control, name: 'airframe' }}
          {...defaultInputNumberProps}
        />

        <FormInputNumber
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.backshop')}
          label={t('pages.dynamic-view.create-modal.fields.placeholders.backshop')}
          controller={{ control, name: 'backshop' }}
          {...defaultInputNumberProps}
        />

        <FormInputNumber
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.engineering')}
          label={t('pages.dynamic-view.create-modal.fields.placeholders.engineering')}
          controller={{ control, name: 'engineering' }}
          {...defaultInputNumberProps}
        />

        <FormInputNumber
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.interior')}
          label={t('pages.dynamic-view.create-modal.fields.placeholders.interior')}
          controller={{ control, name: 'interior' }}
          {...defaultInputNumberProps}
        />

        <FormInputNumber
          label={t('pages.dynamic-view.create-modal.fields.placeholders.ndt')}
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.ndt')}
          controller={{ control, name: 'ndt' }}
          {...defaultInputNumberProps}
        />

        <FormInputNumber
          label={t('pages.dynamic-view.create-modal.fields.placeholders.components')}
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.components')}
          controller={{ control, name: 'components' }}
          {...defaultInputNumberProps}
        />

        <FormInputNumber
          label={t('pages.dynamic-view.create-modal.fields.placeholders.paint')}
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.paint')}
          controller={{ control, name: 'paint' }}
          {...defaultInputNumberProps}
        />

        <FormInputNumber
          label={t('pages.dynamic-view.create-modal.fields.placeholders.total-blhs')}
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.total-blhs')}
          controller={{ control, name: 'totalBLHs' }}
          {...defaultInputNumberProps}
          disabled
        />
      </div>

      <div className={sectionRow()}>
        <h3 className={sectionTitle()}>{t('pages.dynamic-view.create-modal.sections-titles.rates')}</h3>

        <FormInputNumber
          label={t('pages.dynamic-view.create-modal.fields.placeholders.airframe-rate')}
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.airframe-rate')}
          controller={{ control, name: 'airframeRate' }}
          {...defaultInputNumberProps}
        />

        <FormInputNumber
          label={t('pages.dynamic-view.create-modal.fields.placeholders.backshop-rate')}
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.backshop-rate')}
          controller={{ control, name: 'backshopRate' }}
          {...defaultInputNumberProps}
        />

        <FormInputNumber
          label={t('pages.dynamic-view.create-modal.fields.placeholders.engineering-rate')}
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.engineering-rate')}
          controller={{ control, name: 'engineeringRate' }}
          {...defaultInputNumberProps}
        />

        <FormInputNumber
          label={t('pages.dynamic-view.create-modal.fields.placeholders.interior-rate')}
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.interior-rate')}
          controller={{ control, name: 'interiorRate' }}
          {...defaultInputNumberProps}
        />

        <FormInputNumber
          label={t('pages.dynamic-view.create-modal.fields.placeholders.ndt-rate')}
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.ndt-rate')}
          controller={{ control, name: 'ndtRate' }}
          {...defaultInputNumberProps}
        />

        <FormInputNumber
          label={t('pages.dynamic-view.create-modal.fields.placeholders.components-rate')}
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.components-rate')}
          controller={{ control, name: 'componentsRate' }}
          {...defaultInputNumberProps}
        />

        <FormInputNumber
          label={t('pages.dynamic-view.create-modal.fields.placeholders.paint-rate')}
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.paint-rate')}
          controller={{ control, name: 'paintRate' }}
          {...defaultInputNumberProps}
        />

        <div className={ratesContainer()}>
          <FormInputNumber
            label={t('pages.dynamic-view.create-modal.fields.placeholders.airframe-material-rate')}
            placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.airframe-material-rate')}
            controller={{ control, name: 'airframeMaterialRate' }}
            {...defaultInputNumberProps}
          />

          <FormInputNumber
            label={t('pages.dynamic-view.create-modal.fields.placeholders.backshop-material-rate')}
            placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.backshop-material-rate')}
            controller={{ control, name: 'backshopMaterialRate' }}
            {...defaultInputNumberProps}
          />

          <FormInputNumber
            placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.components-rate')}
            label={t('pages.dynamic-view.create-modal.fields.placeholders.components-rate')}
            controller={{ control, name: 'componentMaterialRate' }}
            {...defaultInputNumberProps}
          />

          <FormInputNumber
            placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.miscellaneous-rate')}
            label={t('pages.dynamic-view.create-modal.fields.placeholders.miscellaneous-rate')}
            controller={{ control, name: 'miscellaneousRate' }}
            {...defaultInputNumberProps}
          />
        </div>
      </div>
    </section>
  );

  const onCancel = () => {
    setOpen(false);
  };

  return (
    <Modal
      className={modal()}
      variant="window"
      open={open}
      setOpen={setOpen}
      onCancel={onCancel}
      onClose={onCancel}
      onOk={onOk}
      okButtonContent={t('pages.dynamic-view.multiple-edit.edit-events')}
      title={t('pages.dynamic-view.multiple-edit.title')}
      subTitle={t('pages.dynamic-view.multiple-edit.subtitle', { number: eventIds.length })}
      disableOnOkButton={isLoading}>
      <form className={form()}>
        <Collapse defaultOpen collapsedSection={EventInformation}>
          <div>{t('pages.dynamic-view.create-modal.sections-titles.event-information')}</div>
        </Collapse>

        <Collapse defaultOpen collapsedSection={BLHAndRates}>
          {t('pages.dynamic-view.create-modal.sections-titles.blhs-and-rates')}
        </Collapse>
      </form>
    </Modal>
  );
}

export default MultipleEventEdit;
