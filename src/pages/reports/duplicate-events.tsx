/* eslint-disable style/jsx-one-expression-per-line */
/* eslint-disable style/jsx-newline */
import { useEffect, useRef, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { t } from 'i18next';
import { useForm } from 'react-hook-form';
import { CiCircleInfo } from 'react-icons/ci';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';

import { Button, FormMonthPicker } from 'components';
import Search from 'components/search';
import Opco from 'components/select/opco';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { PARAMETERS, REPORTS } from 'constants/endpoints';
import { DATE } from 'constants/formats';
import { UPLOADS_LOGS } from 'constants/routes';
import { useLockBackButton, useModal, useNotification, useReactMutate } from 'hooks';
import { revisionsStore } from 'store';

import { cardTitleTextStyles, ReportCard, section, sectionRow } from './report-styles';

import type { CustomerForFleetType, CustomerForParameters } from 'types';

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

function DuplicateEventsReport() {
  const [localValues, setLocalValues] = useState<Record<string, string | undefined>>({});
  const [resetKey, setResetKey] = useState(0);

  const { control, getValues, setValue, reset, resetField, trigger } = useForm<any>({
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

  useLockBackButton(isOpen);

  const clearForm = () => {
    suppressAutofill.current = true;

    const empty = {
      opCo: undefined,
      revision: undefined,
      customerCode: [],
      fleetTypeId: [],
      timeFrame: [null, null],
    };

    setValue('timeFrame', [null, null]);
    setResetKey((k) => k + 1);
    reset(empty, { keepDefaultValues: false });
    setLocalValues({});
  };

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

  const generateReport = async () => {
    const currentValues = getValues();
    const isFormValid = await trigger();

    if (!isFormValid) {
      return;
    }

    const data = {
      reportType: 'DUPLICATE_EVENTS_REPORT',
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
        revisionName: currentValues.revision,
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
              key={`${resetKey}-search`}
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

export default DuplicateEventsReport;
