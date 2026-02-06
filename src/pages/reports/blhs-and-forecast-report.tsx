import { useEffect, useRef, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { t } from 'i18next';
import { useForm, useWatch } from 'react-hook-form';
import { CiCircleInfo } from 'react-icons/ci';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';

import { Button, FormCheckbox, FormMonthPicker, FormRadioButton } from 'components';
import Search from 'components/search';
import Opco from 'components/select/opco';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { PARAMETERS, REPORTS } from 'constants/endpoints';
import { DATE } from 'constants/formats';
import { BLHS_PARAMETERS, LABOR_PARAMETERS, MATERIAL_PARAMETERS, SUMMARY_PARAMETERS } from 'constants/report';
import { UPLOADS_LOGS } from 'constants/routes';
import { useLockBackButton, useModal, useNotification, useReactMutate } from 'hooks';
import { revisionsStore } from 'store';

import { cardTitleTextStyles, ReportCard, section, sectionRow, sectionRowFullSize, sectionSmall } from './report-styles';

import type { FieldError } from 'react-hook-form';
import type { CategoryParameters, CustomerForFleetType, CustomerForParameters } from 'types';

const required = t('schemas.errors.required');

const reportFilterSchema = z.object({
  opCo: z.string({ required_error: required }).min(1, { message: required }),
  revision: z.string({ required_error: required }).min(1, { message: required }),
  timeFrame: z
    .array(
      z
        .date({ required_error: t('schemas.errors.required') })
        .refine((val) => !Number.isNaN(val.getTime()), { message: t('schemas.errors.invalid-date') }),
    )
    .min(2, { message: t('schemas.errors.invalid-date-range') }),
});

function toErrorString(fieldErrors: FieldError) {
  return Object.values(fieldErrors)
    .map((error) => {
      if (!error) {
        return '';
      }

      if (typeof error === 'string') {
        return error;
      }

      if (error && 'message' in error) {
        return error.message;
      }

      return '';
    })
    .join('\n');
}

function BlhRevenueForecastReport() {
  const [localValues, setLocalValues] = useState<Record<string, string | undefined>>({});

  const {
    control,
    getValues,
    setValue,
    reset,
    resetField,
    trigger,
    setError,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(reportFilterSchema),
    mode: 'onChange',
  });
  const suppressAutofill = useRef(false);

  const { mutate, isLoading } = useReactMutate();
  const { notification } = useNotification();
  const navigate = useNavigate();
  const { revisionId: revisionIdQuery } = useParams<{ revisionId: string }>();

  const { modal, isOpen } = useModal();
  const store = revisionsStore.getState();
  const { opcoCode, opcoId, revisionCode, selectedRevision, selectedRevisionId, opcoImage } = store;

  const selectAllCheck = useWatch({ control, name: 'selectAll' });
  const blhsCheck = useWatch({ control, name: 'blhs' });
  const laborRevenueCheck = useWatch({ control, name: 'labor-revenue' });
  const materialMiscCheck = useWatch({ control, name: 'material-miscellaneous' });
  const summaryCheck = useWatch({ control, name: 'summary' });

  const clearForm = () => {
    suppressAutofill.current = true;

    const empty = {
      opCo: undefined,
      revision: undefined,
      customerCode: [],
      fleetTypeId: [],
      category: [],
      timeFrame: [],
      rates: undefined,
      distribution: undefined,
    };

    reset(empty, { keepDefaultValues: false });
    reset({ keepDefaultValues: false });
    setLocalValues({});
  };

  useLockBackButton(isOpen);

  useEffect(() => {
    if (!revisionIdQuery || suppressAutofill.current) {
      return;
    }

    if (!getValues('opCo') && opcoId) {
      setValue('opCo', opcoId, { shouldDirty: false, shouldValidate: true });
    }

    if (!getValues('revision') && selectedRevision) {
      setValue('revision', selectedRevision, { shouldDirty: false, shouldValidate: true });
    }

    setLocalValues((prev) => ({
      ...prev,
      opCo: opcoCode ?? prev.opCo,
      opCoId: opcoId ?? prev.opCoId,
      opCoName: opcoImage ?? prev.opCoName,
      fromRevision: selectedRevisionId ?? prev.fromRevision,
      revisionCode: revisionCode ?? prev.revisionCode,
      revisionName: selectedRevision ?? prev.revisionName,
    }));
  }, [revisionIdQuery, opcoId, opcoCode, selectedRevision, selectedRevisionId, revisionCode, getValues, setValue, opcoImage]);

  // Select and unselect all inputs when we press "Select All"
  useEffect(() => {
    if (selectAllCheck !== undefined) {
      BLHS_PARAMETERS.forEach((p) => setValue(p.value, selectAllCheck));
      setValue('blhs', selectAllCheck);
      LABOR_PARAMETERS.forEach((p) => setValue(p.value, selectAllCheck));
      setValue('labor-revenue', selectAllCheck);
      MATERIAL_PARAMETERS.forEach((p) => setValue(p.value, selectAllCheck));
      setValue('material-miscellaneous', selectAllCheck);
      SUMMARY_PARAMETERS.forEach((p) => setValue(p.value, selectAllCheck));
      setValue('summary', selectAllCheck);
    }
  }, [selectAllCheck, setValue]);

  useEffect(() => {
    setValue('distribution', 'LINEAR');
  }, [setValue]);

  const generateReport = async () => {
    const currentValues = getValues();
    const isFormValid = await trigger();

    const allFields = [
      ...BLHS_PARAMETERS.map((p) => p.value),
      ...LABOR_PARAMETERS.map((p) => p.value),
      ...MATERIAL_PARAMETERS.map((p) => p.value),
      ...SUMMARY_PARAMETERS.map((p) => p.value),
    ];

    const selectedParameters: string[] = [];

    allFields.forEach((key) => {
      if (currentValues[key]) {
        selectedParameters.push(key);
      }
    });

    if (selectedParameters.length === 0) {
      setError('blhsLaborParameters', { type: '', message: t('schemas.errors.at-least-one-parameter') });

      return;
    }

    if (!isFormValid) {
      return;
    }

    const data = {
      reportType: 'REVENUE_BLHS_FORECAST',
      parameter: {
        opco: localValues.opCoName,
        revisionCode: localValues.fromRevision,
        revisionId: localValues.fromRevision,
        dateRange: {
          initialDate: dayjs(new Date(currentValues.timeFrame?.[0])).format(DATE.YEAR_MONTH_DAY_DASH),
          endDate: dayjs(new Date(currentValues.timeFrame?.[1])).endOf('month').format(DATE.YEAR_MONTH_DAY_DASH),
        },
        customers: currentValues?.customerCode?.map(
          (customer: { data: CustomerForParameters; name: string; value: string }) => customer.value,
        ),
        fleetTypes: currentValues?.fleetTypeId?.map(
          (customer: { data: CustomerForFleetType; name: string; value: string }) => customer.value,
        ),
        categories: currentValues?.category?.map(
          (customer: { data: CategoryParameters; name: string; value: string }) => customer.value,
        ),
        distribution: currentValues.distribution,
        revisionName: currentValues.revision,
        blhsLaborParameters: selectedParameters,
      },
    };

    mutate(
      {
        url: REPORTS.INDEX,
        method: 'POST',
        json: {
          ...data,
        },
      },
      {
        onSettled: (_, error) => {
          if (error?.data) {
            notification({
              variant: 'error',
              content: error?.data?.message,
              autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
            });
          } else {
            modal({
              logo: <CiCircleInfo size={76} className="text-[#B51B32]" />,
              variant: 'info',
              title: t('pages.reports.cards.report-started'),
              subTitle: (
                <p className="text-gray-600">
                  <strong>NOTE:</strong>

                  {'Once completed, you can download the report in the '}

                  <strong>HMS Logs</strong>

                  {'under the '}

                  <strong>Reports tab.</strong>
                </p>
              ),
              okButtonContent: t('pages.reports.cards.view-report'),
              cancelButtonContent: t('pages.reports.cards.close'),
              disableCloseOnBackdrop: true,
              disableCloseOnEscape: true,
              blurBackdrop: true,
              onCancel: () => undefined,
              onOk: (args) => {
                navigate(`${UPLOADS_LOGS}/?tab=Reports`);
                clearForm();
                args.onSuccessCallback();
              },
            });
          }
        },
      },
    );
  };

  return (
    <div>
      <div className={ReportCard()}>
        <p className={cardTitleTextStyles()}>{t('pages.reports.type-of-report.revenue-database')}</p>

        <section className={section()}>
          <div className={sectionRow()}>
            <Opco
              controller={{ control, name: 'opCo' }}
              label={t('pages.home.modals.revision-modal.fields.labels.opco')}
              onSelectOption={(option) => {
                setLocalValues((prev) => ({ ...prev, opCoName: option?.data?.opcoName }));
              }}
            />

            <Search.Multiple<any, CustomerForParameters>
              placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-customer')}
              label={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-customer')}
              controller={{ name: 'customerCode', control }}
              url={PARAMETERS.CUSTOMERS.INDEX}
              labelSelector={(value) => value.code}
              valueSelector={(value) => value.id}
            />

            <Search.Multiple<any, CategoryParameters>
              placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-category')}
              label={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-category')}
              controller={{ name: 'category', control }}
              url={PARAMETERS.CATEGORY.INDEX}
              labelSelector={(value) => value.categoryName}
              valueSelector={(value) => value.categoryId}
            />
          </div>

          <div className={sectionRow()}>
            <Search.Revision
              placeholder={t('pages.home.modals.revision-modal.fields.labels.search-by-revision')}
              controller={{ control, name: 'revision' }}
              label={t('pages.home.modals.revision-modal.fields.labels.search-by-revision')}
              onSelectOption={(option) => {
                setLocalValues((prev) => ({
                  ...prev,
                  fromRevision: option?.value,
                  revisionCode: option?.data?.revisionCode,
                  revisionName: option?.data?.revisionName,
                }));

                resetField('customerCode', { defaultValue: [] });
                resetField('fleetTypeId', { defaultValue: [] });
                resetField('category', { defaultValue: [] });
              }}
            />

            <Search.Multiple<any, CustomerForFleetType>
              label={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.search-fleet-type')}
              placeholder={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.search-fleet-type')}
              controller={{ name: 'fleetTypeId', control }}
              url={PARAMETERS.FLEET_TYPE.INDEX}
              labelSelector={(value) => value.fleetTypeName}
              valueSelector={(value) => value.fleetTypeId}
            />
          </div>
        </section>
      </div>

      <div className={ReportCard()}>
        <p className={cardTitleTextStyles()}>{t('pages.reports.cards.dates')}</p>

        <section className={section()}>
          <div className={sectionRow()}>
            <FormMonthPicker
              popoverProps={{ zIndex: 350 }}
              type="range"
              label="Search by Date"
              size="sm"
              placeholder="Search by Date"
              classNames={{ input: 'w-[362px]', wrapper: 'w-[362px]' }}
              controller={{
                control,
                name: 'timeFrame',
              }}
            />
          </div>
        </section>
      </div>

      <div className={ReportCard()}>
        <p className={cardTitleTextStyles()}>{t('pages.reports.cards.distribution')}</p>

        <section className={sectionSmall()}>
          <div className={sectionRowFullSize()}>
            <FormRadioButton
              variant="group"
              controller={{ control, name: 'distribution' }}
              options={[
                { value: t('pages.reports.cards.linear-value'), label: t('pages.reports.cards.linear') },
                { value: t('pages.reports.cards.non-linear-value'), label: t('pages.reports.cards.non-linear') },
              ]}
            />
          </div>
        </section>
      </div>

      <div className={ReportCard()}>
        <p className={cardTitleTextStyles()}>{t('pages.reports.cards.blhs-labor-parameters')}</p>

        <section className={section()}>
          <div className={sectionRowFullSize()}>
            <div className="flex">
              <div className="flex w-40 flex-col gap-3">
                <FormCheckbox
                  controller={{ control, name: 'selectAll' }}
                  label={t('pages.reports.cards.select-all')}
                  className="border-b-4 border-gray-300 pb-2"
                />
              </div>

              <div className="flex w-40 flex-col gap-3">
                <FormCheckbox
                  controller={{ control, name: 'blhs' }}
                  label={t('pages.reports.cards.blhs')}
                  className="border-b-4 border-gray-300 pb-2"
                  onChange={() => BLHS_PARAMETERS.forEach((p) => setValue(p.value, !blhsCheck))}
                />

                {BLHS_PARAMETERS.map((blhsParameter) => (
                  <FormCheckbox
                    key={blhsParameter.value}
                    controller={{ control, name: blhsParameter.value }}
                    label={blhsParameter.label}
                    onChange={() => {
                      const values = getValues();
                      const allChecked = BLHS_PARAMETERS.every(({ value }) => values[value]);

                      setValue('blhs', allChecked);
                    }}
                  />
                ))}
              </div>

              <div className="flex w-40 flex-col gap-3">
                <FormCheckbox
                  controller={{ control, name: 'labor-revenue' }}
                  label={t('pages.reports.cards.labor-revenue')}
                  className="border-b-4 border-gray-300 pb-2"
                  onChange={() => LABOR_PARAMETERS.forEach((p) => setValue(p.value, !laborRevenueCheck))}
                />

                {LABOR_PARAMETERS.map((laborParameter) => (
                  <FormCheckbox
                    key={laborParameter.value}
                    controller={{ control, name: laborParameter.value }}
                    label={laborParameter.label}
                    onChange={() => {
                      const values = getValues();
                      const allChecked = LABOR_PARAMETERS.every(({ value }) => values[value]);

                      setValue('labor-revenue', allChecked);
                    }}
                  />
                ))}
              </div>

              <div className="flex w-60 flex-col gap-3">
                <FormCheckbox
                  controller={{ control, name: 'material-miscellaneous' }}
                  label={t('pages.reports.cards.material-miscellaneous')}
                  className="border-b-4 border-gray-300 pb-2"
                  onChange={() => MATERIAL_PARAMETERS.forEach((p) => setValue(p.value, !materialMiscCheck))}
                />

                {MATERIAL_PARAMETERS.map((materialParameter) => (
                  <FormCheckbox
                    key={materialParameter.value}
                    controller={{ control, name: materialParameter.value }}
                    label={materialParameter.label}
                    onChange={() => {
                      const values = getValues();
                      const allChecked = MATERIAL_PARAMETERS.every(({ value }) => values[value]);

                      setValue('material-miscellaneous', allChecked);
                    }}
                  />
                ))}
              </div>

              <div className="flex w-60 flex-col gap-3">
                <FormCheckbox
                  controller={{ control, name: 'summary' }}
                  label={t('pages.reports.cards.summary')}
                  className="border-b-4 border-gray-300 pb-2"
                  onChange={() => SUMMARY_PARAMETERS.forEach((p) => setValue(p.value, !summaryCheck))}
                />

                {SUMMARY_PARAMETERS.map((summaryParameter) => (
                  <FormCheckbox
                    key={summaryParameter.value}
                    controller={{ control, name: summaryParameter.value }}
                    label={summaryParameter.label}
                    onChange={() => {
                      const values = getValues();
                      const allChecked = SUMMARY_PARAMETERS.every(({ value }) => values[value]);

                      setValue('summary', allChecked);
                    }}
                  />
                ))}
              </div>
            </div>

            {errors.blhsLaborParameters && (
              <p className="text-start text-body-xxs-regular leading-5 text-red-500">
                {toErrorString(errors.blhsLaborParameters as FieldError)}
              </p>
            )}
          </div>
        </section>
      </div>

      <div className="mt-6 flex justify-center gap-4">
        <Button variant="secondary" size="extra-large" disabled={isLoading} onClick={clearForm}>
          {t('pages.reports.cards.clear-fields')}
        </Button>

        <Button variant="primary" size="extra-large" onClick={generateReport} disabled={isLoading}>
          {t('pages.reports.cards.generate-report')}
        </Button>
      </div>
    </div>
  );
}

export default BlhRevenueForecastReport;
