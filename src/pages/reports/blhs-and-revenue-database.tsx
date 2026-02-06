/* eslint-disable style/jsx-one-expression-per-line */
/* eslint-disable style/jsx-newline */
/* eslint-disable promise/always-return */
/* eslint-disable promise/catch-or-return */
import { useEffect, useRef, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { t } from 'i18next';
import { useForm } from 'react-hook-form';
import { CiCircleInfo } from 'react-icons/ci';
import { useNavigate, useParams } from 'react-router-dom';

import { Button, FormCheckbox, FormMonthPicker, FormRadioButton } from 'components';
import Search from 'components/search';
import Opco from 'components/select/opco';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { PARAMETERS, REPORTS } from 'constants/endpoints';
import { DATE } from 'constants/formats';
import { UPLOADS_LOGS } from 'constants/routes';
import { useLockBackButton, useModal, useNotification, useReactMutate } from 'hooks/index';
import { revisionsStore } from 'store';

import { blhRevenueDatabaseSchema } from './form/schema';
import {
  cardTitleTextStyles,
  ReportCard,
  section,
  sectionRow,
  sectionRowFullSize,
  sectionRowWithMargin,
  sectionSmall,
} from './report-styles';

import type { CategoryParameters, CustomerForFleetType, CustomerForParameters } from 'types';

function BlhRevenueDatabase() {
  const [localValues, setLocalValues] = useState<Record<string, string | undefined>>({});
  const [resetKey, setResetKey] = useState(0);
  const { mutate, isLoading } = useReactMutate();
  const { modal, isOpen } = useModal();
  const navigate = useNavigate();
  const { notification } = useNotification();
  const { revisionId: revisionIdQuery } = useParams<{ revisionId: string }>();
  const store = revisionsStore.getState();
  const { opcoCode, opcoId, revisionCode, selectedRevision, selectedRevisionId, opcoImage } = store;

  const { control, getValues, trigger, watch, setValue, reset, resetField } = useForm<any>({
    resolver: zodResolver(blhRevenueDatabaseSchema),
    mode: 'onChange',
  });

  const didPrefill = useRef(false);
  const suppressAutofill = useRef(false);

  useLockBackButton(isOpen);

  useEffect(() => {
    if (!revisionIdQuery || didPrefill.current || suppressAutofill.current) {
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

    didPrefill.current = true;
  }, [revisionIdQuery, opcoId, opcoCode, opcoImage, selectedRevision, selectedRevisionId, revisionCode, getValues, setValue]);

  const clearForm = () => {
    suppressAutofill.current = true;

    const empty = {
      opCo: undefined,
      revision: undefined,
      customerCode: [],
      fleetTypeId: [],
      category: [],

      search: [],

      'time-frame': 'Disabled',
      rates: 'Disabled',
      distribution: 'Linear',
      selectAll: false,
      financial: false,
      operational: false,
      commercial: false,
    };

    setValue('distribution', 'Linear');
    reset(empty, { keepDefaultValues: false });
    setLocalValues({});
    setResetKey((k) => k + 1);
  };

  useEffect(() => {
    setValue('distribution', 'Linear');
    setValue('time-frame', 'Disabled');
    setValue('rates', 'Disabled');
  }, [setValue]);

  const generateReport = async () => {
    const isFormValid = await trigger();

    if (!isFormValid) {
      return;
    }

    const currentValues = getValues();

    const allFlags = ['FINANCIAL', 'OPERATIONAL', 'COMMERCIAL'] as const;

    const selectedFlags = [];

    if (currentValues.selectAll) {
      selectedFlags.push(...allFlags);
    } else {
      if (currentValues.financial) {
        selectedFlags.push('FINANCIAL');
      }

      if (currentValues.operational) {
        selectedFlags.push('OPERATIONAL');
      }

      if (currentValues.commercial) {
        selectedFlags.push('COMMERCIAL');
      }
    }

    const data = {
      reportType: 'BLHS_REVENUE_DATABASE',
      parameter: {
        opco: localValues.opCoName,
        revisionId: localValues.fromRevision,
        revisionCode: localValues.revisionCode,
        revisionName: localValues.revisionName,
        dateRange: {
          initialDate: dayjs(new Date(currentValues.search?.[0])).format(DATE.YEAR_MONTH_DAY_DASH),
          endDate: dayjs(new Date(currentValues.search?.[1])).endOf('month').format(DATE.YEAR_MONTH_DAY_DASH),
        },
        customers: currentValues?.customerCode?.map(
          (customer: { data: CustomerForParameters; name: string; value: string }) => customer.value,
        ),
        fleetTypes: currentValues?.fleetTypeId?.map(
          (customer: { data: CustomerForFleetType; name: string; value: string }) => customer.value,
        ),
        timeFrame: currentValues['time-frame']?.toUpperCase(),
        rates: currentValues.rates?.toUpperCase(),
        flags: selectedFlags,
        categories: currentValues?.category?.map(
          (customer: { data: CategoryParameters; name: string; value: string }) => customer.value,
        ),
        distribution: currentValues.distribution?.toUpperCase(),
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
                  <strong>NOTE:</strong> Once completed, you can download the report in the <strong>HMS Logs</strong> under the
                  <strong> Reports tab.</strong>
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

  const [selectAll, financial, operational, commercial] = watch(['selectAll', 'financial', 'operational', 'commercial']) as [
    boolean,
    boolean,
    boolean,
    boolean,
  ];

  const isBulkUpdating = useRef(false);
  const suppressSelectAllEffectOnce = useRef(false);

  useEffect(() => {
    if (suppressSelectAllEffectOnce.current) {
      suppressSelectAllEffectOnce.current = false;

      return;
    }

    isBulkUpdating.current = true;

    const next = !!selectAll;
    const current = getValues();

    (['financial', 'operational', 'commercial'] as const).forEach((key) => {
      if (current[key] !== next) {
        setValue(key, next, { shouldDirty: true, shouldValidate: true });
      }
    });

    Promise.resolve().then(() => {
      isBulkUpdating.current = false;
    });
  }, [selectAll, getValues, setValue]);

  useEffect(() => {
    if (isBulkUpdating.current) {
      return;
    }

    const allThreeChecked = financial && operational && commercial;

    if (allThreeChecked !== selectAll) {
      suppressSelectAllEffectOnce.current = true;
      setValue('selectAll', allThreeChecked, { shouldDirty: true, shouldValidate: true });
    }
  }, [financial, operational, commercial, selectAll, setValue]);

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
                setLocalValues((prev) => ({ ...prev, opCo: option?.data?.opcoCode }));
                setLocalValues((prev) => ({ ...prev, opCoId: option?.data?.id }));
                setLocalValues((prev) => ({ ...prev, opCoName: option?.data?.opcoName }));

                resetField('customerCode', { defaultValue: [] });
                resetField('fleetTypeId', { defaultValue: [] });
                resetField('category', { defaultValue: [] });
                resetField('revision', { defaultValue: '' });
              }}
            />
            <Search.Multiple<any, CustomerForParameters>
              key={`${resetKey}-customer`}
              placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-customer')}
              label={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-customer')}
              controller={{ name: 'customerCode', control }}
              url={PARAMETERS.CUSTOMERS.INDEX}
              labelSelector={(value) => value.code}
              valueSelector={(value) => value.id}
              customSelectPlaceholder="Tag"
            />

            <Search.Multiple<any, CategoryParameters>
              key={`${resetKey}-category`}
              placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-category')}
              label={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-category')}
              controller={{ name: 'category', control }}
              url={PARAMETERS.CATEGORY.INDEX}
              labelSelector={(value) => value.categoryName}
              valueSelector={(value) => value.categoryId}
              customSelectPlaceholder="Tag"
            />
          </div>

          <div className={sectionRowWithMargin()}>
            <Search.Revision
              placeholder={t('pages.reports.placeholder.revision')}
              controller={{ control, name: 'revision' }}
              opCoIds={localValues.opCoId ? [localValues.opCoId] : []}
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
              key={`${resetKey}-fleetType`}
              label={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.search-fleet-type')}
              placeholder={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.search-fleet-type')}
              controller={{ name: 'fleetTypeId', control }}
              url={PARAMETERS.FLEET_TYPE.INDEX}
              labelSelector={(value) => value.fleetTypeName}
              valueSelector={(value) => value.fleetTypeId}
              customSelectPlaceholder="Tag"
            />
          </div>
        </section>
      </div>

      <div className={ReportCard()}>
        <p className={cardTitleTextStyles()}>{t('pages.reports.cards.dates')}</p>

        <section className={section()}>
          <div className={sectionRow()}>
            <FormMonthPicker
              key={`${resetKey}-search`}
              popoverProps={{ zIndex: 350 }}
              type="range"
              label="Search by Date"
              size="sm"
              placeholder="Search by Date"
              classNames={{ input: 'w-[362px]', wrapper: 'w-[362px]' }}
              controller={{
                control,
                name: 'search',
              }}
            />
          </div>
        </section>
      </div>

      <div className={ReportCard()}>
        <p className={cardTitleTextStyles()}>{t('pages.reports.cards.time-frame')}</p>

        <section className={sectionSmall()}>
          <div className={sectionRowFullSize()}>
            <FormRadioButton
              variant="group"
              controller={{ control, name: 'time-frame' }}
              options={[
                { value: t('pages.reports.cards.disabled'), label: t('pages.reports.cards.disabled') },
                { value: 'YEARLY', label: t('pages.reports.cards.yearly-breakdown') },
                { value: 'MONTHLY_YEARLY', label: t('pages.reports.cards.monthly-breakdown') },
              ]}
            />
          </div>
        </section>
      </div>

      <div className={ReportCard()}>
        <p className={cardTitleTextStyles()}>{t('pages.reports.cards.rates')}</p>

        <section className={sectionSmall()}>
          <div className={sectionRowFullSize()}>
            <FormRadioButton
              variant="group"
              controller={{ control, name: 'rates' }}
              options={[
                { value: t('pages.reports.cards.disabled'), label: t('pages.reports.cards.disabled') },
                { value: t('pages.reports.cards.enabled'), label: t('pages.reports.cards.enabled') },
              ]}
            />
          </div>
        </section>
      </div>

      <div className={ReportCard()}>
        <p className={cardTitleTextStyles()}>{t('pages.reports.cards.flags')}</p>

        <section className={section()}>
          <div className={sectionRowFullSize()}>
            <div className="flex gap-3">
              <FormCheckbox controller={{ control, name: 'selectAll' }} label={t('pages.reports.cards.select-all')} />

              <FormCheckbox controller={{ control, name: 'financial' }} label={t('pages.reports.cards.financial')} />

              <FormCheckbox controller={{ control, name: 'operational' }} label={t('pages.reports.cards.operational')} />

              <FormCheckbox controller={{ control, name: 'commercial' }} label={t('pages.reports.cards.commercial')} />
            </div>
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
                { value: t('pages.reports.cards.linear'), label: t('pages.reports.cards.linear') },
                { value: 'NON_LINEAR', label: t('pages.reports.cards.non-linear'), tooltip: t('pages.reports.cards.note') },
              ]}
            />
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

export default BlhRevenueDatabase;
