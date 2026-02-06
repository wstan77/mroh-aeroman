import { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { t } from 'i18next';
import { useForm } from 'react-hook-form';
import { Trans } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { Button, FormMonthPicker, FormMultiCheckbox, FormRadioButton } from 'components';
import Search from 'components/search';
import Opco from 'components/select/opco';
import { PARAMETERS, REPORTS } from 'constants/endpoints';
import { DATE } from 'constants/formats';
import { UPLOADS_LOGS } from 'constants/routes';
import { useLockBackButton, useModal, useReactMutate } from 'hooks';
import { revisionsStore } from 'store';
import { HMSVersion, ReportDistro, ReportFlag, ReportOverflow, ReportType } from 'types/api/report';

import { hsmReport } from '../form/schema';
import { cardTitleTextStyles, ReportCard, section, sectionRow, sectionRowFullSize, sectionSmall } from '../report-styles';

import type { HmsReportForm } from '../form/schema';
import type { CategoryParameters, CustomerForFleetType, CustomerForParameters } from 'types';

type RevisionInfo = {
  id: string;
  code: string;
  opcoName: string;
};

function HmsReportToPayload(schema: HmsReportForm, info: RevisionInfo) {
  const dates = schema.dateRange.map((date) => dayjs(date));
  const customers = schema.customers ?? [];
  const categories = schema.categories ?? [];
  const fleetTypes = schema.fleetTypes ?? [];
  const flags: string[] = schema.flags ?? [];

  return {
    reportType: ReportType.MSH,
    parameter: {
      opco: info.opcoName,
      revisionId: info.id,
      revisionCode: info.code,
      revisionName: schema.revision,
      customers: customers.map((customer) => customer.value),
      categories: categories.map((c) => c.value),
      dateRange: {
        initialDate: dayjs(dates[0]).format(DATE.YEAR_MONTH_DAY_DASH),
        endDate: dayjs(dates[1]).endOf('month').format(DATE.YEAR_MONTH_DAY_DASH),
      },
      fleetTypes: fleetTypes.map((ft) => ft.value),
      hmsVersion: schema.hmsVersion,
      flags,
      distribution: schema.distribution,
      overflowHanger: schema.overflow,
    },
  };
}

export function HmsReport() {
  const store = revisionsStore.getState();
  const [sendError, setSendError] = useState('');
  const [revision, setRevision] = useState<RevisionInfo>({
    id: store.selectedRevisionId || '',
    code: store.revisionCode || '',
    opcoName: store.opcoImage || '',
  });

  const { mutate, isLoading } = useReactMutate();
  const navigate = useNavigate();
  const { modal, isOpen } = useModal();

  const formControl = useForm<HmsReportForm>({
    resolver: zodResolver(hsmReport),
    mode: 'onChange',
    defaultValues: {
      opCo: store.opcoCode || '',
      revision: store.selectedRevision || '',
    },
  });

  const { control, handleSubmit, reset, setValue, formState } = formControl;
  const errors = formState.errors;

  useLockBackButton(isOpen);

  const submit = (schema: HmsReportForm) => {
    if (isLoading) {
      return;
    }

    mutate(
      {
        url: REPORTS.INDEX,
        method: 'POST',
        json: HmsReportToPayload(schema, revision),
      },
      {
        onSuccess: () => {
          modal({
            variant: 'info',
            title: t('pages.reports.cards.report-started'),
            subTitle: (
              <div>
                <Trans i18nKey="pages.reports.cards.report-description" />
              </div>
            ),
            okButtonContent: t('pages.reports.cards.view-report'),
            cancelButtonContent: t('pages.reports.cards.close'),
            onOk: ({ onSuccessCallback }) => {
              onSuccessCallback();
              navigate(`${UPLOADS_LOGS}/?tab=Reports`);
              reset({});
            },
            onCancel: () => {
              reset({});
            },
          });
        },
        onError: (error) => {
          const msg = error?.data?.message || t('texts.notifications.something-went-wrong');

          setSendError(Array.isArray(msg) ? msg.join(', ') : msg);
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(submit)} onReset={() => reset({ opCo: '', revision: '' })}>
      <div className={ReportCard()}>
        <p className={cardTitleTextStyles()}>HMS</p>

        <section className={section()}>
          <div className={sectionRow()}>
            <Opco
              valueKey="opcoCode"
              controller={{ control, name: 'opCo' }}
              label={t('pages.home.modals.revision-modal.fields.labels.opco')}
              onSelectOption={({ data }) => {
                setRevision((prev) => ({
                  ...prev,
                  opcoName: data?.opcoName || '',
                }));

                setValue('revision', '');
              }}
            />

            <Search.Multiple<HmsReportForm, CustomerForParameters>
              placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-customer')}
              label={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-customer')}
              controller={{ name: 'customers', control }}
              url={PARAMETERS.CUSTOMERS.INDEX}
              labelSelector={(value) => value.code}
              valueSelector={(value) => value.id}
            />

            <Search.Multiple<HmsReportForm, CategoryParameters>
              placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-category')}
              label={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-category')}
              controller={{ name: 'categories', control }}
              url={PARAMETERS.CATEGORY.INDEX}
              labelSelector={(value) => value.categoryName}
              valueSelector={(value) => value.categoryId}
            />
          </div>

          <div className={sectionRow()}>
            <Search.Multiple<HmsReportForm, CustomerForFleetType>
              label={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.search-fleet-type')}
              placeholder={t('pages.revenue-options.tables.rates.modals.create-edit.fields.placeholders.search-fleet-type')}
              controller={{ name: 'fleetTypes', control }}
              url={PARAMETERS.FLEET_TYPE.INDEX}
              labelSelector={(value) => value.fleetTypeName}
              valueSelector={(value) => value.fleetTypeId}
            />

            <Search.Revision
              placeholder={t('pages.home.modals.revision-modal.fields.labels.search-by-revision')}
              controller={{ control, name: 'revision' }}
              label={t('pages.home.modals.revision-modal.fields.labels.search-by-revision')}
              onSelectOption={({ data }) => {
                setRevision((prev) => ({
                  ...prev,
                  id: data?.revisionId || '',
                  code: data?.revisionCode || '',
                }));
              }}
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
              controller={{ control, name: 'dateRange' }}
            />
          </div>
        </section>
      </div>

      <div className={ReportCard()}>
        <p className={cardTitleTextStyles()}>{t('pages.reports.hms.version.title')}</p>

        <section className={sectionSmall()}>
          <div className={sectionRowFullSize()}>
            <FormRadioButton
              variant="group"
              controller={{ control, name: 'hmsVersion' }}
              options={[
                { value: HMSVersion.BlhSummary, label: t('pages.reports.hms.version.withSummary') },
                { value: HMSVersion.NoBlhSummary, label: t('pages.reports.hms.version.withoutSummary') },
                { value: HMSVersion.Blackout, label: t('pages.reports.hms.version.blackout') },
              ]}
            />

            {errors.hmsVersion?.message && <p className="mt-1 text-red-500">{errors.hmsVersion.message}</p>}
          </div>
        </section>
      </div>

      <div className={ReportCard()}>
        <p className={cardTitleTextStyles()}>{t('pages.reports.cards.flags')}</p>

        <section className={section()}>
          <div className={sectionRowFullSize()}>
            <FormMultiCheckbox
              checkAll
              options={[
                { label: t('pages.reports.cards.financial'), value: ReportFlag.Financial },
                { label: t('pages.reports.cards.operational'), value: ReportFlag.Operational },
                { label: t('pages.reports.cards.commercial'), value: ReportFlag.Commercial },
              ]}
              controller={{ control, name: 'flags' }}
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
                { value: ReportDistro.Linear, label: t('pages.reports.cards.linear') },
                { value: ReportDistro.NonLinear, label: t('pages.reports.cards.non-linear') },
              ]}
            />

            {errors.distribution?.message && <p className="mt-1 text-red-500">{errors.distribution.message}</p>}
          </div>
        </section>
      </div>

      <div className={ReportCard()}>
        <p className={cardTitleTextStyles()}>{t('pages.reports.hms.overflow.text')}</p>

        <section className={sectionSmall()}>
          <div className={sectionRowFullSize()}>
            <FormRadioButton
              variant="group"
              controller={{ control, name: 'overflow' }}
              options={[
                { value: ReportOverflow.Enabled, label: t('pages.reports.hms.overflow.enabled') },
                { value: ReportOverflow.Disabled, label: t('pages.reports.hms.overflow.disabled') },
              ]}
            />

            {errors.overflow?.message && <p className="mt-1 text-red-500">{errors.overflow.message}</p>}
          </div>
        </section>
      </div>

      <div className="my-4">{sendError && <p className="text-sm font-medium text-red-500">{sendError}</p>}</div>

      <div className="mt-6 flex justify-center gap-4">
        <Button variant="secondary" size="extra-large" type="reset" disabled={!formState.isDirty} loading={isLoading}>
          {t('pages.reports.cards.clear-fields')}
        </Button>

        <Button variant="primary" size="extra-large" type="submit" loading={isLoading}>
          {t('pages.reports.cards.generate-report')}
        </Button>
      </div>
    </form>
  );
}
