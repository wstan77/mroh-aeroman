/* eslint-disable style/operator-linebreak */
/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { LoadingOverlay } from '@mantine/core';
import dayjs from 'dayjs';
import { t } from 'i18next';
import { useFieldArray, useForm } from 'react-hook-form';
import { FaPlus } from 'react-icons/fa6';
import { IoClose } from 'react-icons/io5';

import {
  Button,
  FormCheckbox,
  FormDatePicker,
  FormInput,
  FormInputNumber,
  FormSelect,
  Modal,
  Toggle,
  Tooltip,
} from 'components';
import Collapse from 'components/collapse';
import Multiselect from 'components/multiselect';
import Search from 'components/search';
import ENDPOINTS, { PARAMETERS, REVISIONS } from 'constants/endpoints';
import FORMATS from 'constants/formats';
import { useNotification, useReactMutate, useReactQuery } from 'hooks';

import { extractOptionsValue, getShortMessage, transformEventSegmentionData } from './create-event-helpers';
import eventSchema, { defaultSegmentationValues, defaultValues } from './create-event-schema';
import CreateEventStyles from './create-event-styles';

import type { EventFormValues } from './create-event-schema';
import type { AssignRatesResponse, CreateEventProps } from './create-event-types';
import type { InputNumberProps, SelectOption } from 'components';
import type { ModalOnOkProps } from 'components/modal/modal-types';
import type { AircraftPattern, CheckTypePattern, EditFormSegment, Flag } from 'types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function CreateEvent(props: CreateEventProps) {
  const {
    form,
    section,
    sectionRow,
    datePickerInput,
    datePickerPlaceholder,
    datePickerWrapper,
    checkboxBody,
    checkboxLabel,
    sectionTitle,
    segmentationTitle,
    addSegmentationButton,
    eventInfoSection,
    eventInfoRow,
    segmentationContainer,
    modal,
    ratesContainer,
    sectionRowSegment,
  } = CreateEventStyles();

  const {
    open,
    setOpen,
    subTitle,
    title,
    details,
    isNew,
    revisionId,
    refetch,
    defaultFlags,
    defaultSelectedOperationalFlags,
    editFormData,
    loadingEvent,
    setEventId,
    eventId,
    sessionId,
    editLocalValues,
    holidayOptions,
    undoKindsRef,
    redoKindsRef,
    setIsEditing,
    closureDate,
    operationalFlags,
  } = props;
  const defaultData = isNew ? defaultValues : editFormData || { ...defaultValues, segmentationList: [] };

  const { control, trigger, watch, setValue, getValues, reset, setError, clearErrors } = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    mode: 'onChange',
    values: {
      ...defaultData,
      flagsOperational: operationalFlags,
      dateIn: defaultData.dateIn || details.dateIn,
      dateOut: defaultData.dateOut || details.dateOut,
    },
  });

  const defaultInputNumberProps: InputNumberProps = {
    maxLength: 16,
    decimals: 6,
  };

  const defaultInputNumberSegmentProps: InputNumberProps = {
    maxLength: 5,
    decimals: 0,
  };

  const { oldPatternId = null } = editLocalValues;
  const [localValues, setLocalValues] = useState<Record<string, string | undefined>>({ ...editLocalValues });
  const [fleetTypeName, setFleetTypeName] = useState<string | null>(null);

  const [eventPatternOptions, setEventPatternOptions] = useState<SelectOption<{ name: string; value: string }>[]>([
    { name: 'None', value: 'none' },
  ]);
  const [rateTemplateId, setRateTemplateId] = useState<string | null>(null);
  const [displayEventPattern, setDisplayEventPattern] = useState(true);
  const [shouldDisplayEventSegmentation, setShouldDisplayEventSegmentation] = useState(false);
  const dateIn = watch('dateIn');
  const dateOut = watch('dateOut');
  const airframeBlhs = watch('airframe') || 0;
  const backshopBlhs = watch('backshop') || 0;
  const engineeringBlhs = watch('engineering') || 0;
  const interiorBlhs = watch('interior') || 0;
  const ndtBlhs = watch('ndt') || 0;
  const componentsBlhs = watch('components') || 0;
  const paintBlhs = watch('paint') || 0;

  const { fields: holidaysValues, append: appendHoliday, remove: removeHoliday } = useFieldArray({ control, name: 'holidays' });

  const {
    fields: segmentationValues,
    append: appendSegmentation,
    remove: removeSegmentation,
    update: updateSegmentation,
  } = useFieldArray({ control, name: 'segmentationList' });

  const { mutate, isLoading } = useReactMutate();
  const { mutate: assignRatesMutate } = useReactMutate<AssignRatesResponse>();

  const { notification } = useNotification();

  useReactQuery<AircraftPattern[]>({
    url: PARAMETERS.AIRCRAFT.PATTERN_BY_ID(localValues.aircraftId || ''),
    searchParams: {
      pageSize: 5,
      page: 0,
    },

    onSuccess: (response) => {
      if (response.data) {
        const { data } = response;
        const firstWithPatternId = data.find((item) => item.patternId);

        if (firstWithPatternId) {
          setEventPatternOptions((prev) => {
            const newOption = {
              name: 'Fleet Type',
              value: firstWithPatternId.patternId,
            };

            const exists = prev.some((opt) => opt.name === 'Fleet Type');

            if (exists) {
              return prev.map((opt) => (opt.name === 'Fleet Type' ? newOption : opt));
            }

            return [...prev, newOption];
          });
        } else {
          setEventPatternOptions((prev) => prev.filter((opt) => opt.name !== 'Fleet Type'));
        }
      }
    },

    onError: () => {
      setEventPatternOptions((prev) => prev.filter((opt) => opt.name !== 'Fleet Type'));
    },

    enabled: Boolean(localValues.aircraftId),
  });

  useReactQuery<CheckTypePattern[]>({
    url: PARAMETERS.PATTERNS_CHECK_TYPES.BY_ID(localValues.checkTypeId || ''),
    searchParams: {
      pageSize: 5,
      page: 0,
    },

    onSuccess: (response) => {
      if (response.data) {
        const { data } = response;
        const firstWithPatternId = data.find((item) => item.patternId);

        if (firstWithPatternId) {
          setEventPatternOptions((prev) => {
            const newOption = {
              name: 'Check Type',
              value: firstWithPatternId.patternId,
            };

            const exists = prev.some((opt) => opt.name === 'Check Type');

            if (exists) {
              return prev.map((opt) => (opt.name === 'Check Type' ? newOption : opt));
            }

            return [...prev, newOption];
          });
        } else {
          setEventPatternOptions((prev) => prev.filter((opt) => opt.name !== 'Check Type'));
        }
      }
    },

    onError: () => {
      setEventPatternOptions((prev) => prev.filter((opt) => opt.name !== 'Check Type'));
    },

    enabled: Boolean(localValues.checkTypeId),
  });

  const previousValuesRef = useRef<{
    customerId: string | undefined;
    fleetTypeId: string | undefined;
    checkTypeId: string | undefined;
    dateIn: Date | undefined;
  }>({
    customerId: undefined,
    fleetTypeId: undefined,
    checkTypeId: undefined,
    dateIn: undefined,
  });

  const firstRunRef = useRef(true);
  const lastRequestKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const currentDateIn = getValues('dateIn');
    const year = currentDateIn?.getFullYear();
    const { customerId, fleetTypeId, checkTypeId } = localValues;

    const shouldHaveFleetAndCheckType = Boolean(fleetTypeId) && Boolean(checkTypeId);
    const allFieldsHaveValue = Boolean(customerId) && shouldHaveFleetAndCheckType && Boolean(currentDateIn) && Boolean(year);

    if (!allFieldsHaveValue) {
      return;
    }

    const prev = previousValuesRef.current;

    const fleetTypeAndChecktypeChanged = prev.fleetTypeId !== fleetTypeId || prev.checkTypeId !== checkTypeId;

    const customerIdAndDateInChanged = prev.customerId !== customerId || prev.dateIn?.getTime() !== currentDateIn?.getTime();

    const hasChanged = fleetTypeAndChecktypeChanged || customerIdAndDateInChanged;

    const requestKey = JSON.stringify({
      customerId,
      fleetTypeId,
      checkTypeId,
      year,
    });

    if (firstRunRef.current) {
      firstRunRef.current = false;

      if (!isNew) {
        previousValuesRef.current = {
          customerId,
          fleetTypeId,
          checkTypeId,
          dateIn: currentDateIn ? new Date(currentDateIn) : undefined,
        };

        lastRequestKeyRef.current = requestKey;

        return;
      }
    }

    if (!hasChanged) {
      return;
    }

    if (lastRequestKeyRef.current === requestKey) {
      return;
    }

    previousValuesRef.current = {
      customerId,
      fleetTypeId,
      checkTypeId,
      dateIn: currentDateIn ? new Date(currentDateIn) : undefined,
    };

    lastRequestKeyRef.current = requestKey;

    assignRatesMutate(
      {
        url: REVISIONS.BY_ID.ASSIGN_RATES(revisionId ?? ''),
        method: 'POST',
        json: {
          year,
          customerId,
          fleetTypeId,
          checkTypeId,
        },
      },
      {
        onSettled: (response, error) => {
          if (error) {
            notification({
              variant: 'error',
              content: getShortMessage(error.data?.message || ''),
              autoCloseDuration: 12000,
            });
          } else {
            const data = response?.data as AssignRatesResponse;

            if (data) {
              setValue('airframeRate', Number.parseFloat(data.airframeRate || '0'), { shouldDirty: true });
              setValue('backshopRate', Number.parseFloat(data.backshopRate || '0'), { shouldDirty: true });
              setValue('engineeringRate', Number.parseFloat(data.engineeringRate || '0'), { shouldDirty: true });
              setValue('interiorRate', Number.parseFloat(data.interiorsRate || '0'), { shouldDirty: true });
              setValue('ndtRate', Number.parseFloat(data.ndtRate || '0'), { shouldDirty: true });
              setValue('componentsRate', Number.parseFloat(data.componentsRate || '0'), { shouldDirty: true });
              setValue('paintRate', Number.parseFloat(data.paintRate || '0'), { shouldDirty: true });
              setRateTemplateId(data.rateId || null);
            }
          }
        },
      },
    );
  }, [
    localValues.customerId,
    localValues.fleetTypeId,
    localValues.checkTypeId,
    getValues,
    revisionId,
    assignRatesMutate,
    notification,
    setValue,
    isNew,
  ]);

  useEffect(() => {
    if (isNew) {
      return;
    }

    const patternType = editLocalValues?.patternType;
    const existingOldPatternId = editLocalValues?.oldPatternId;

    if (patternType === 'FLEET_TYPE' && existingOldPatternId && UUID_REGEX.test(existingOldPatternId)) {
      setEventPatternOptions((prev) => {
        const newOption = { name: 'Fleet Type', value: existingOldPatternId };

        const idx = prev.findIndex((opt) => opt.name === 'Fleet Type');

        if (idx >= 0) {
          const clone = [...prev];

          clone[idx] = newOption;

          return clone;
        }

        return [...prev, newOption];
      });
    }
  }, [isNew, editLocalValues, setEventPatternOptions, setValue]);

  const eventMessage: ReactNode = (
    <span>
      {`${t('pages.dynamic-view.create-event.event')} :`}

      <br />

      <strong>{`${getValues().customerCode} ${fleetTypeName || ''} ${getValues().checkType} ${getValues().tailNumber}`}</strong>

      {` ${isNew ? t('pages.dynamic-view.create-event.created') : t('pages.dynamic-view.create-event.updated')}`}
    </span>
  );

  const onOk = async ({ onFailedCallback, onSuccessCallback }: ModalOnOkProps) => {
    const isFormValid = await trigger();
    const currentValues = getValues();

    const globalDateOut = currentValues.dateOut;
    const globalDateIn = currentValues.dateIn;
    let isSegmentationValid = true;

    if (closureDate && globalDateIn && closureDate >= globalDateIn) {
      const formatDate = dayjs(closureDate).format(FORMATS.DATE.DAY_MONTH_YEAR_DIGIT_DASH);

      notification({
        variant: 'error',
        content: t('texts.notifications.block-edit', { date: formatDate }),
        autoCloseDuration: 12000,
      });

      return;
    }

    if (globalDateOut && currentValues.segmentationList?.length > 0) {
      currentValues.segmentationList.forEach((segmentation, index) => {
        const line = segmentation?.line;
        const dateIn = segmentation?.dateIn;
        const tatNum = Number(segmentation?.tat) || 0;
        const formattedDateIn = segmentation?.dateIn ? dayjs(segmentation.dateIn).startOf('day') : null;
        const calculatedEnd = formattedDateIn ? formattedDateIn.add(tatNum, 'day') : null;

        // Validate that each segmentation.dateIn is not greater than the global dateOut
        if (dateIn && dayjs(dateIn).isAfter(dayjs(globalDateOut), 'day')) {
          setError(`segmentationList.${index}.dateIn`, {
            type: 'manual',
            message: t('pages.dynamic-view.create-modal.errors.seg-father-date-in'),
          });

          isSegmentationValid = false;
        }

        if (calculatedEnd && calculatedEnd.isAfter(globalDateOut, 'day')) {
          setError(`segmentationList.${index}.dateIn`, {
            type: 'manual',
            message: t('pages.dynamic-view.create-modal.errors.seg-duration'),
          });

          isSegmentationValid = false;
        }

        if (dateIn && tatNum > 0 && !line) {
          setError(`segmentationList.${index}.line`, {
            type: 'manual',
            message: t('pages.dynamic-view.create-modal.errors.required'),
          });

          isSegmentationValid = false;
        }

        if (dateIn && tatNum === 0 && line) {
          setError(`segmentationList.${index}.tat`, {
            type: 'manual',
            message: t('pages.dynamic-view.create-modal.errors.required'),
          });

          isSegmentationValid = false;
        }
      });
    }

    if (!isFormValid || !isSegmentationValid) {
      onFailedCallback();

      return;
    }

    let selectedPatternId = null;

    if (isNew) {
      selectedPatternId = currentValues.pattern === 'none' ? null : currentValues.pattern;
    } else if (oldPatternId === currentValues.pattern) {
      selectedPatternId = oldPatternId;
    } else if (!UUID_REGEX.test(currentValues.pattern)) {
      selectedPatternId = oldPatternId;
    } else {
      selectedPatternId = currentValues.pattern === 'none' ? null : currentValues.pattern;
    }

    const commercialFlags = currentValues.flags.map((flag) => flag.value);
    const operationalFlags = currentValues?.flagsOperational?.map((flag) => flag.value) || [];
    const mergedFlagIds = Array.from(new Set([...commercialFlags, ...operationalFlags]));

    mutate(
      {
        url: isNew ? ENDPOINTS.EVENTS.CREATE(revisionId) : ENDPOINTS.EVENTS.UPDATED(revisionId, eventId || ''),
        method: isNew ? 'POST' : 'PUT',
        headers: {
          ...(sessionId ? { 'X-Session-ID': sessionId } : {}),
        },
        json: {
          dates: {
            dateIn: currentValues.dateIn,
            dateOut: currentValues.dateOut,
            tat: currentValues.tat,
            holidays: extractOptionsValue(currentValues.holidays),
          },
          flagsIds: mergedFlagIds.length ? mergedFlagIds : null,
          eventSegmentations: transformEventSegmentionData(currentValues.segmentationList as EditFormSegment[]),
          eventInformation: {
            isPinned: currentValues.pinEvent,
            isHideEventHMS: currentValues.hideEvent,
            customerId: localValues.customerId,
            checkTypeId: localValues.checkTypeId,
            tailNumber: localValues.tailNumber,
            lineId: localValues.lineId,
            patternId: selectedPatternId,
            categoryId: localValues.categoryId,
            workOrder: currentValues.workOrder,
            customerLine: currentValues.customerLine,
            billingEfficiency: Number.parseFloat(String(currentValues.billingEfficiency ?? '')),
          },
          blhsAndRates: {
            blhs: {
              airframe: currentValues.airframe,
              backshop: currentValues.backshop,
              engineering: currentValues.engineering,
              interior: currentValues.interior,
              ndt: currentValues.ndt,
              components: currentValues.components,
              paint: currentValues.paint,
              totalBlhs: currentValues.totalBLHs,
            },
            rates: {
              airframeRate: currentValues.airframeRate,
              backshopRate: currentValues.backshopRate,
              engineeringRate: currentValues.engineeringRate,
              interiorRate: currentValues.interiorRate,
              ndtRate: currentValues.ndtRate,
              paintRate: currentValues.paintRate,
              airframeMaterialRate: currentValues.airframeMaterialRate,
              backshopMaterialRate: currentValues.backshopMaterialRate,
              componentMaterialRate: currentValues.componentMaterialRate,
              miscellaneousRate: currentValues.miscellaneousRate,
              componentsRate: currentValues.componentsRate,
              rateTemplateId,
            },
          },
        },
      },
      {
        onSettled: (_, error) => {
          if (error) {
            setIsEditing(false);

            notification({
              variant: 'error',
              content: error.data?.message,
              autoCloseDuration: 12000,
            });

            onFailedCallback();
          } else {
            refetch();

            undoKindsRef.current.push(t('pages.dynamic-view.create-event.event'));
            redoKindsRef.current = [];

            notification({
              variant: 'success',
              content: eventMessage,
              autoCloseDuration: 12000,
            });

            onSuccessCallback();
          }
        },
      },
    );
  };

  const onCancel = () => {
    if (isLoading) {
      return;
    }

    reset();
    setEventId(null);
    setOpen(false);
  };

  const prevValuesRef = useRef({
    dateIn: null as Date | null,
    dateOut: null as Date | null,
    tat: null as number | null,
  });

  // function to handle tat date in and date out calculation
  useEffect(() => {
    // Normalize TAT to number to compare correctly
    const currentTatRaw = watch('tat');
    const currentTatNum = Number(currentTatRaw);
    const hasValidTat = !Number.isNaN(currentTatNum);

    // Special case: if there is dateIn and TAT but NO dateOut, create it and exit (avoid loops)
    if (dateIn && !dateOut && hasValidTat) {
      setValue('dateOut', dayjs(dateIn).add(currentTatNum, 'day').toDate(), {
        shouldDirty: true,
        shouldValidate: true,
        shouldTouch: true,
      });

      return;
    }

    if (!dateIn || !dateOut) {
      return;
    }

    const inDay = dayjs(dateIn).startOf('day');
    const outDay = dayjs(dateOut).startOf('day');

    const prev = prevValuesRef.current;

    const hasDateInChanged = prev.dateIn === null || !dayjs(prev.dateIn).isSame(inDay, 'day');
    const hasDateOutChanged = prev.dateOut === null || !dayjs(prev.dateOut).isSame(outDay, 'day');

    const prevTatNum = prev.tat == null ? null : Number(prev.tat);
    const hasTatChanged = prevTatNum === null || prevTatNum !== currentTatNum;

    const diffDays = outDay.diff(inDay, 'day');

    if (hasTatChanged && hasValidTat) {
      const newOut = inDay.add(currentTatNum, 'day');

      if (!newOut.isSame(outDay, 'day')) {
        setValue('dateOut', newOut.toDate(), {
          shouldDirty: true,
          shouldValidate: true,
          shouldTouch: true,
        });
      }

      // We save normalized prev and exit to avoid triggering the reverse recalculation
      prevValuesRef.current = {
        dateIn: inDay.toDate(),
        dateOut: outDay.toDate(),
        tat: currentTatNum,
      };

      return;
    }

    // If dateIn or dateOut changes, recalculate TAT
    if ((hasDateInChanged || hasDateOutChanged) && diffDays !== currentTatNum) {
      setValue('tat', diffDays, {
        shouldDirty: true,
        shouldValidate: true,
        shouldTouch: true,
      });
    }

    // Date order validation
    if (diffDays < 0) {
      setError('dateIn', {
        type: 'manual',
        message: 'DATE IN has to be prior than DATE OUT',
      });
    } else {
      clearErrors('dateIn');
    }

    // Save previous values for comparison in next render
    prevValuesRef.current = {
      dateIn: inDay.toDate(),
      dateOut: outDay.toDate(),
      tat: hasValidTat ? currentTatNum : null,
    };
  }, [dateIn, dateOut, setValue, setError, clearErrors, watch]);

  useEffect(() => {
    if (editFormData) {
      setShouldDisplayEventSegmentation((editFormData?.segmentationList?.length ?? 0) > 0);
      setLocalValues({ ...editLocalValues });
    }
  }, [editFormData]);

  useEffect(() => {
    const initialBLHS = Number(airframeBlhs) + Number(backshopBlhs) + Number(engineeringBlhs) + Number(interiorBlhs);
    const totalBLHs = initialBLHS + Number(ndtBlhs) + Number(componentsBlhs) + Number(paintBlhs);

    if (totalBLHs > 0) {
      setValue('totalBLHs', totalBLHs, { shouldDirty: true, shouldTouch: true, shouldValidate: true });
    }
  }, [airframeBlhs, backshopBlhs, engineeringBlhs, interiorBlhs, ndtBlhs, componentsBlhs, paintBlhs, setValue]);

  useEffect(() => {
    if (dateIn && segmentationValues.length > 0) {
      setValue('segmentationList.0.dateIn', dateIn, {
        shouldValidate: true,
        shouldDirty: true,
        shouldTouch: true,
      });
    }
  }, [dateIn, segmentationValues, setValue]);

  const watchedSegmentation = watch('segmentationList');

  useEffect(() => {
    if (!dateOut || !watchedSegmentation?.length) {
      return;
    }

    watchedSegmentation.forEach((segmentation, index) => {
      const currentDateIn = segmentation?.dateIn;
      const currentTat = Number(segmentation?.tat);

      if (currentDateIn && typeof currentTat === 'number' && !Number.isNaN(currentTat)) {
        const calculatedEnd = dayjs(currentDateIn).add(currentTat, 'day');
        const globalDateOutDayjs = dayjs(dateOut);

        // Validate that it does not exceed the global dateOut
        if (calculatedEnd.isAfter(globalDateOutDayjs, 'day')) {
          setError(`segmentationList.${index}.dateIn`, {
            type: 'manual',
            message: 'Segmentation duration must not exceed parent event’s end date.',
          });
        } else {
          clearErrors(`segmentationList.${index}.dateIn`);
        }

        // If there is a next segment, update its dateIn
        if (watchedSegmentation[index + 1] && currentTat) {
          const nextDateIn = watchedSegmentation[index + 1].dateIn;
          const nextExpected = calculatedEnd.toDate();

          // Only update if it is different from the current value
          if (!dayjs(nextDateIn).isSame(nextExpected, 'day')) {
            setValue(`segmentationList.${index + 1}.dateIn`, nextExpected, {
              shouldDirty: true,
              shouldValidate: true,
              shouldTouch: true,
            });
          }
        }
      }
    });
  }, [JSON.stringify(watchedSegmentation), dateOut]);

  useEffect(() => {
    if (!localValues.aircraftId && !localValues.checkTypeId) {
      if (isNew) {
        setDisplayEventPattern(true);
        setValue('pattern', '', { shouldDirty: true, shouldTouch: true, shouldValidate: true });
      } else {
        setDisplayEventPattern(false);
      }
    }
  }, [localValues.aircraftId, localValues.checkTypeId]);

  const onUncheckHoliday = (value: string | number) => {
    const current = getValues('holidays');

    const idx = current.findIndex((flag: { name: string; value: string }) => flag.value === value);

    if (idx >= 0) {
      removeHoliday(idx);
    }
  };

  const DateCollapsedSection = (
    <section className={section()}>
      <div className={sectionRow()}>
        <FormDatePicker
          label="Date In"
          popoverProps={{ zIndex: 350, withinPortal: false, position: 'bottom', middlewares: { flip: false, shift: false } }}
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.date-in')}
          classNames={{ wrapper: datePickerWrapper(), input: datePickerInput(), placeholder: datePickerPlaceholder() }}
          controller={{
            control,
            name: 'dateIn',
          }}
        />

        <FormInputNumber
          label={t('pages.dynamic-view.create-modal.fields.placeholders.tat')}
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.tat')}
          controller={{ control, name: 'tat' }}
          maxLength={5}
        />
      </div>

      <div className={sectionRow()}>
        <FormDatePicker
          label="Date Out"
          popoverProps={{ zIndex: 350, withinPortal: false, position: 'bottom', middlewares: { flip: false, shift: false } }}
          classNames={{ wrapper: datePickerWrapper(), input: datePickerInput(), placeholder: datePickerPlaceholder() }}
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.date-out')}
          defaultDate={dateIn ?? undefined}
          controller={{
            control,
            name: 'dateOut',
          }}
        />

        <Multiselect
          options={holidayOptions}
          placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.holidays')}
          label={t('pages.dynamic-view.create-modal.fields.placeholders.holidays')}
          values={holidaysValues}
          onCheckOption={(option) => appendHoliday(option)}
          onUncheckOption={(index) => onUncheckHoliday(index)}
          disabled={isNew}
        />
      </div>
    </section>
  );

  const EventInformationCollapsedSection = (
    <section className={eventInfoSection()}>
      <div className={eventInfoRow()}>
        <div className={sectionRow()}>
          <FormCheckbox
            controller={{ control, name: 'pinEvent' }}
            defaultChecked
            label={t('pages.dynamic-view.create-modal.fields.labels.pin-event')}
            classNames={{ label: checkboxLabel(), body: checkboxBody() }}
          />

          <Search.CustomerCode
            placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-customer')}
            label={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-customer')}
            controller={{ control, name: 'customerCode' }}
            onSelectOption={(option) => setLocalValues((prev) => ({ ...prev, customerId: option.data?.id }))}
          />

          <Search.CheckType
            placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-check-type')}
            label={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-check-type')}
            controller={{ control, name: 'checkType' }}
            onSelectOption={(option) => {
              setDisplayEventPattern(false);
              setLocalValues((prev) => ({ ...prev, checkTypeId: option.data?.checkTypeId }));

              setValue('additionalInformation', option.data?.additionalInformation || '', {
                shouldDirty: true,
                shouldTouch: true,
                shouldValidate: true,
              });
            }}
          />

          <Search.Aircraft
            placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-tail-number')}
            label={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-tail-number')}
            controller={{ control, name: 'tailNumber' }}
            onSelectOption={(option) => {
              setDisplayEventPattern(false);
              setFleetTypeName(option.data?.fleetTypeName || null);

              setLocalValues((prev) => ({
                ...prev,
                tailNumber: option.data?.aircraftId,
                aircraftId: option.data?.aircraftId,
                fleetTypeId: option.data?.fleetTypeId,
              }));
            }}
          />

          <Search.Line
            placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-line')}
            label={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-line')}
            controller={{ control, name: 'line' }}
            onSelectOption={(option) => setLocalValues((prev) => ({ ...prev, lineId: option.data?.id }))}
            revisionId={revisionId || ''}
          />

          <FormSelect
            controller={{ control, name: 'pattern' }}
            options={eventPatternOptions}
            label={t('pages.dynamic-view.create-modal.fields.placeholders.event-pattern')}
            placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.event-pattern')}
            disabled={displayEventPattern}
          />
        </div>

        <div className={sectionRow()}>
          <FormCheckbox
            controller={{ control, name: 'hideEvent' }}
            label={t('pages.dynamic-view.create-modal.fields.labels.hide-event-in-the-hms-report')}
            classNames={{ label: checkboxLabel(), body: checkboxBody() }}
          />

          <Search.Category
            placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-category')}
            label={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-category')}
            controller={{ control, name: 'category' }}
            onSelectOption={(option) => setLocalValues((prev) => ({ ...prev, categoryId: option.data?.categoryId }))}
          />

          <FormInput
            placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.additional-information')}
            label={t('pages.dynamic-view.create-modal.fields.placeholders.additional-information')}
            disabled
            controller={{ control, name: 'additionalInformation' }}
          />

          <FormInput
            placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.work-order')}
            label={t('pages.dynamic-view.create-modal.fields.placeholders.work-order')}
            controller={{ control, name: 'workOrder' }}
          />

          <FormInput
            placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.customer-line')}
            label={t('pages.dynamic-view.create-modal.fields.placeholders.customer-line')}
            controller={{ control, name: 'customerLine' }}
          />

          <FormInputNumber
            placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.billing-efficiency')}
            label={t('pages.dynamic-view.create-modal.fields.placeholders.billing-efficiency')}
            controller={{ control, name: 'billingEfficiency' }}
          />
        </div>
      </div>

      <h3 className={sectionTitle()}>{t('pages.dynamic-view.create-modal.sections-titles.flags')}</h3>

      <div className={eventInfoRow()}>
        <div className="flex">
          {!isNew && (
            <div className="mr-[7px] w-[300px]">
              <Search.Multiple<EventFormValues, Flag>
                label={t('pages.dynamic-view.create-modal.fields.placeholders.operational')}
                controller={{ name: 'flagsOperational', control }}
                url={REVISIONS.BY_ID.FLAGS.DATA(revisionId ?? '')}
                labelSelector={(value) => value.flagName}
                valueSelector={(value) => value.id}
                defaultFlags={defaultSelectedOperationalFlags}
              />
            </div>
          )}

          <div className="w-[300px]">
            <Search.Multiple<EventFormValues, Flag>
              label={t('pages.dynamic-view.create-modal.fields.placeholders.commercial')}
              controller={{ name: 'flags', control }}
              url={REVISIONS.BY_ID.FLAGS.DATA(revisionId ?? '')}
              labelSelector={(value) => value.flagName}
              valueSelector={(value) => value.id}
              defaultFlags={defaultFlags}
              filter={{ key: 'flagStatus', value: 'INACTIVE' }}
            />
          </div>
        </div>

        <div className={sectionRow()} />
      </div>

      <div className="flex justify-between">
        <div>
          <h3 className={sectionTitle()}>{t('pages.dynamic-view.create-modal.sections-titles.event-segmentation')}</h3>
        </div>

        <div>
          <Toggle
            onChange={(value) => setShouldDisplayEventSegmentation(value.currentTarget.checked)}
            checked={shouldDisplayEventSegmentation}
          />
        </div>
      </div>

      {shouldDisplayEventSegmentation &&
        segmentationValues.map((segmentation, index) => {
          return (
            <div key={segmentation.id} className={segmentationContainer()}>
              <h4 className={segmentationTitle()}>
                {t('pages.dynamic-view.create-modal.sections-titles.segmentation-block-title', { number: index + 1 })}

                {index + 1 === 3 && (
                  <Tooltip label="Delete this segmentation" position="top" zIndex={1000}>
                    <span className="inline-block">
                      <IoClose onClick={() => removeSegmentation(index)} className="cursor-pointer text-red-500" />
                    </span>
                  </Tooltip>
                )}
              </h4>

              <div className={eventInfoRow()}>
                <div className={sectionRow()}>
                  <Search.Line
                    placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-line')}
                    label={t('pages.dynamic-view.create-modal.fields.placeholders.search-by-line')}
                    controller={{ control, name: `segmentationList.${index}.line` }}
                    revisionId={revisionId || ''}
                    onSelectOption={(option) => {
                      updateSegmentation(index, { ...segmentationValues[index], lineId: option?.data?.id } as EditFormSegment);
                    }}
                  />

                  <FormInputNumber
                    placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.tat')}
                    label={t('pages.dynamic-view.create-modal.fields.placeholders.tat')}
                    controller={{ control, name: `segmentationList.${index}.tat` }}
                    {...defaultInputNumberSegmentProps}
                  />
                </div>

                <div className={sectionRowSegment()}>
                  <FormDatePicker
                    label={t('pages.dynamic-view.create-modal.fields.placeholders.date-in')}
                    popoverProps={{
                      zIndex: 350,
                      withinPortal: false,
                      position: 'bottom',
                      middlewares: { flip: false, shift: false },
                    }}
                    classNames={{
                      wrapper: datePickerWrapper(),
                      input: datePickerInput(),
                      placeholder: datePickerPlaceholder(),
                    }}
                    placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.date-in')}
                    controller={{
                      control,
                      name: `segmentationList.${index}.dateIn`,
                    }}
                  />

                  <FormInput
                    label={t('pages.dynamic-view.create-modal.fields.placeholders.comments')}
                    placeholder={t('pages.dynamic-view.create-modal.fields.placeholders.comments')}
                    controller={{ control, name: `segmentationList.${index}.comments` }}
                  />
                </div>
              </div>
            </div>
          );
        })}

      {shouldDisplayEventSegmentation && segmentationValues.length < 3 ? (
        <div className={addSegmentationButton()}>
          <Button
            variant="secondary"
            onClick={() => {
              appendSegmentation(defaultSegmentationValues);
            }}>
            <FaPlus size={12} />

            {t('pages.dynamic-view.create-modal.buttons.add-segment')}
          </Button>
        </div>
      ) : null}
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

  return (
    <Modal
      className={modal()}
      variant="window"
      open={open}
      setOpen={setOpen}
      onCancel={onCancel}
      onClose={onCancel}
      onOk={onOk}
      okButtonContent={isNew ? t('utils.common.create') : t('utils.common.update')}
      title={title}
      subTitle={subTitle}
      disableOnOkButton={isLoading}>
      {!loadingEvent ? (
        <form className={form()}>
          <Collapse defaultOpen collapsedSection={DateCollapsedSection}>
            {t('pages.dynamic-view.create-modal.sections-titles.dates')}
          </Collapse>

          <Collapse defaultOpen collapsedSection={EventInformationCollapsedSection}>
            <div>{t('pages.dynamic-view.create-modal.sections-titles.event-information')}</div>
          </Collapse>

          <Collapse defaultOpen collapsedSection={BLHAndRates}>
            {t('pages.dynamic-view.create-modal.sections-titles.blhs-and-rates')}
          </Collapse>
        </form>
      ) : (
        <LoadingOverlay visible zIndex={1000} overlayProps={{ radius: 'sm', blur: 2 }} />
      )}
    </Modal>
  );
}

export default CreateEvent;
