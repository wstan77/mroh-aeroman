import { useEffect, useMemo, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { t } from 'i18next';
import { useForm } from 'react-hook-form';
import { Trans } from 'react-i18next';

import { FormCheckbox, FormDatePicker, FormInput, FormSelect, Modal } from 'components';
import FormYearPicker from 'components/react-hook-form/form-year-input';
import Search from 'components/search';
import Opco from 'components/select/opco';
import { NOTIFICATION_CLOSE_TIME } from 'constants/default';
import { PARAMETERS, REVISIONS } from 'constants/endpoints';
import { CREATION_METHOD_BLANK, creationMethodValue } from 'constants/revision';
import { useLockBackButton, useModal, useNotification, useReactMutate } from 'hooks';
import useReactQuery from 'hooks/use-react-query/use-react-query';
import { isValidUUID } from 'utils';

import { creationMethodOptions, getWeekOptionsForYear, typeOfCopyOptions } from './revision-modal-data';
import { revisionSchema } from './revision-modal-types';

import type { RevisionModalProps, RevisionSchema } from './revision-modal-types';
import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { TypeOfCopy } from 'constants/revision';
import type { ApiResponse, TypeOfRevision } from 'types';

function RevisionModal(props: RevisionModalProps) {
  const { open, setOpen, formState, invalidate, onSelectAnotherRevision } = props;
  const { isNew, values, selected } = formState;

  const { mutate } = useReactMutate();
  const { notification } = useNotification();
  const { modal, isOpen } = useModal();

  useLockBackButton(isOpen);

  const [localValues, setLocalValues] = useState<Record<string, string | undefined>>({});

  const {
    control,
    trigger,
    reset,
    watch,
    getValues,
    setValue,
    formState: { isDirty, isValid },
    setError,
    clearErrors,
  } = useForm<RevisionSchema>({
    values,
    mode: 'onChange',
    resolver: zodResolver(revisionSchema),
    reValidateMode: 'onChange',
  });

  const creationMethod = watch('creationMethod');
  const isFromExistingRevision = creationMethod === 'from-existing-revision';
  const typeOfCopy = watch('typeOfCopy');
  const isDateRange = typeOfCopy === 'date-range';
  const year = watch('year');
  const week = watch('week');
  const isOfficial = watch('isOfficial');
  const opCoId = watch('opCo');
  const copyStartDate = watch('copyStartDate');
  const copyEndDate = watch('copyEndDate');

  const { response: opCoResponse, refetch: fetchOpCo } = useReactQuery<{ existing_official_revision: boolean }>({
    url: REVISIONS.GET_OFFICIAL(opCoId),
    searchParams: {
      year: dayjs(year).year(),
      week,
    },
    enabled: false,
  });

  const weekOptions = useMemo(() => {
    if (year) {
      const yearNumber = dayjs(year).year();

      return getWeekOptionsForYear(yearNumber);
    }

    return [];
  }, [year]);

  const onClosed = () => {
    setOpen(false);

    reset();
  };

  const getCreationMethod = (): string => {
    const { creationMethod, typeOfCopy } = getValues() as {
      creationMethod: string;
      typeOfCopy: TypeOfCopy;
    };

    if (creationMethod === CREATION_METHOD_BLANK) {
      return 'NEW_BLANK';
    }

    return creationMethodValue[typeOfCopy];
  };

  const onSubmit = async (props: ModalOnOkProps) => {
    const { onFailedCallback, onSuccessCallback } = props;
    const isFormValid = await trigger();

    if (!isFormValid) {
      onFailedCallback();

      return;
    }

    const { year, week, closure, comment, isOfficial, revisionName } = getValues();

    const missingIds = {
      opCo: isNew ? localValues.opCo : localValues.opCo || selected.opCoId,
      fromRevision: isNew ? localValues.fromRevision : localValues.fromRevision || selected.revisionId,
      revisionType: isNew ? localValues.revisionType : localValues.revisionType || selected.revisionType,
    };

    const body = {
      ...missingIds,
      year: dayjs(year).year(),
      week: Number(week),
      revisionName,
      comment,
      closure,
      isOfficial,
      creationMethod: getCreationMethod(),
      ...(getCreationMethod() === 'DATE_RANGE_COPY' ? { copyStartDate, copyEndDate } : {}),
    };

    mutate(
      {
        url: isNew ? REVISIONS.INDEX : REVISIONS.BY_ID.INDEX(selected.revisionId),
        method: isNew ? 'POST' : 'PATCH',
        json: body,
      },
      {
        onSettled: (_, error) => {
          if (error?.data) {
            const alreadyExists = error.data.error === 'REVISION_EXISTS';

            const failedDuplicateKey = isNew
              ? 'texts.notifications.failed-to-create-duplicate'
              : 'texts.notifications.failed-to-edit-duplicate';

            const failedKey = isNew ? 'texts.notifications.failed-to-create' : 'texts.notifications.failed-to-edit';

            notification({
              variant: 'error',
              autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
              content: (
                <Trans
                  i18nKey={alreadyExists ? failedDuplicateKey : failedKey}
                  values={{ type: t('pages.home.modals.revision-modal.new-revision'), name: getValues().revisionName }}
                />
              ),
            });

            onFailedCallback();
          } else {
            notification({
              variant: 'success',
              autoCloseDuration: NOTIFICATION_CLOSE_TIME.DEFAULT,
              content: (
                <Trans
                  i18nKey={isNew ? 'texts.notifications.created-successfully' : 'texts.notifications.updated-successfully'}
                  values={{ type: t('pages.home.modals.revision-modal.new-revision'), name: getValues().revisionName }}
                />
              ),
            });

            onSuccessCallback();
            invalidate();
            onClosed();
          }
        },
      },
    );
  };

  const checkIfOfficial = async (props: ModalOnOkProps) => {
    await fetchOpCo();

    if (opCoResponse?.data?.existing_official_revision) {
      modal({
        title: t('texts.revision-official-replace-it-title', { week, year: dayjs(year).year() }),
        content: <div className="pb-6 text-body-s-regular text-gray-600">{t('texts.revision-official-replace-it')}</div>,
        okButtonContent: 'Continue',
        onCancel: () => undefined,
        onOk: ({ onSuccessCallback }) => {
          onSubmit(props);
          onSuccessCallback();
        },
      });
    } else {
      onSubmit(props);
    }
  };

  const onCreatePress = async (props: ModalOnOkProps) => {
    if (isOfficial) {
      checkIfOfficial(props);
    } else {
      onSubmit(props);
    }
  };

  const { data } = useReactQuery<ApiResponse<TypeOfRevision>>({
    url: PARAMETERS.TYPE_OF_REVISION.INDEX,
    searchParams: {
      pageIndex: 0,
      pageSize: 500,
    },
    queryKey: ['revision-type-list'],
  });

  const revTypeId = values.revisionType;
  const typeData = data?.data?.items;

  useEffect(() => {
    if (isValidUUID(revTypeId) && typeData) {
      const selected = typeData.find((option) => option.id === values.revisionType);

      if (selected) {
        setValue('revisionType', selected.revisionName);
      } else {
        setValue('revisionType', '');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, revTypeId, typeData]);

  useEffect(() => {
    if (weekOptions.length > 0 && values.week) {
      const defaultWeekOption = weekOptions.find((option) => option.value === values.week.toString()) || weekOptions[0];

      if (defaultWeekOption) {
        setValue('week', defaultWeekOption.value);
      }
    }
  }, [weekOptions, values.week, setValue]);

  useEffect(() => {
    if (copyStartDate && copyEndDate && copyStartDate > copyEndDate) {
      setError('copyStartDate', { type: 'custom', message: 'Start date must be before or equal to End date' });

      return;
    }

    clearErrors(['copyStartDate', 'copyEndDate']);
  }, [copyStartDate, copyEndDate, clearErrors, setError]);

  return (
    <Modal
      shouldReRender
      variant="window"
      title={
        isNew
          ? t('pages.home.modals.revision-modal.create-revision-title')
          : t('pages.home.modals.revision-modal.edit-revision-title')
      }
      subTitle={
        isNew
          ? t('pages.home.modals.revision-modal.create-revision-subtitle')
          : t('pages.home.modals.revision-modal.edit-revision-subtitle')
      }
      open={open}
      setOpen={setOpen}
      onCancel={onClosed}
      onClose={onClosed}
      onOk={onCreatePress}
      allowOnClose
      disableOnOkButton={!(isDirty && isValid)}
      okButtonContent={isNew ? 'Create' : 'Update'}>
      <div className="flex flex-col gap-3">
        {isNew && (
          <>
            <Opco
              controller={{ control, name: 'opCo' }}
              label={t('pages.home.modals.revision-modal.fields.labels.opco')}
              onSelectOption={(option) => setLocalValues((prev) => ({ ...prev, opCo: option.data?.id }))}
            />

            <FormSelect
              controller={{ control, name: 'creationMethod' }}
              options={creationMethodOptions}
              label={t('pages.home.modals.revision-modal.fields.labels.revision-creation-method')}
            />
          </>
        )}

        {isFromExistingRevision && (
          <div className="flex flex-col gap-3">
            <Search.Revision
              controller={{ control, name: 'fromRevision' }}
              label={t('pages.home.modals.revision-modal.fields.labels.search-revision')}
              onSelectOption={(option) => {
                onSelectAnotherRevision?.(option.data, localValues);

                setLocalValues((prev) => ({
                  ...prev,
                  fromRevision: option?.value,
                  opCo: opCoId,
                  revisionType: option?.data?.revisionType,
                }));
              }}
            />

            <FormSelect
              controller={{ control, name: 'typeOfCopy' }}
              options={typeOfCopyOptions}
              label={t('pages.home.modals.revision-modal.fields.labels.type-of-copy')}
            />

            {isDateRange && (
              <div className="flex justify-between gap-3 [&>div]:w-full">
                <FormDatePicker
                  controller={{ control, name: 'copyStartDate' }}
                  popoverProps={{ zIndex: 350, withinPortal: false }}
                  label="Start Date"
                />

                <FormDatePicker
                  controller={{ control, name: 'copyEndDate' }}
                  popoverProps={{ zIndex: 350, withinPortal: false }}
                  label="End Date"
                />
              </div>
            )}
          </div>
        )}

        <FormInput
          controller={{ control, name: 'revisionName' }}
          label={t('pages.home.modals.revision-modal.fields.labels.revision-name')}
        />

        <div className="mb-1 flex flex-col gap-1">
          <FormCheckbox
            controller={{ control, name: 'isOfficial' }}
            label={t('pages.home.modals.revision-modal.fields.labels.official-revision')}
            classNames={{ label: 'text-body-xs-regular text-gray-600', body: 'flex items-center' }}
            checked={isOfficial}
            disabled={!year || week === ''}
          />

          <p className="text-left text-caption-regular italic text-gray-600">
            {t('pages.home.modals.revision-modal.texts.official-revision-description')}
          </p>
        </div>

        <Search.RevisionType
          controller={{ control, name: 'revisionType' }}
          label={t('pages.home.modals.revision-modal.fields.labels.revision-type')}
          onSelectOption={(option) => {
            setLocalValues((prev) => ({ ...prev, revisionType: option.data?.id }));
          }}
        />

        <div className="flex justify-between gap-3 [&>div]:w-full">
          <FormYearPicker
            controller={{ control, name: 'year' }}
            placeholder={t('pages.home.modals.revision-modal.fields.labels.year')}
            classNames={{ wrapper: 'm-0' }}
            label={t('pages.home.modals.revision-modal.fields.labels.year')}
            popoverProps={{ zIndex: 350, withinPortal: false, position: 'bottom' }}
          />

          <div className="mt-3">
            <FormSelect
              controller={{ control, name: 'week' }}
              options={weekOptions}
              label={t('pages.home.modals.revision-modal.fields.labels.week')}
              disabled={!year}
              optionClassName="!text-[11px]"
            />
          </div>
        </div>

        <FormInput
          controller={{ control, name: 'comment' }}
          label={t('pages.home.modals.revision-modal.fields.labels.comment')}
        />

        <FormDatePicker
          controller={{ control, name: 'closure' }}
          label={t('pages.home.modals.revision-modal.fields.labels.closure')}
          popoverProps={{ zIndex: 350, position: 'top', withinPortal: false }}
        />
      </div>
    </Modal>
  );
}

export default RevisionModal;
