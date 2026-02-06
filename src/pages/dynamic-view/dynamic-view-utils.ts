import type { EditFormData } from 'types';

function toIds(arr: Array<string | { id: string }> | null | undefined): string[] {
  if (!arr) {
    return [];
  }

  return arr.map((x) => (typeof x === 'string' ? x : x?.id)).filter((x): x is string => Boolean(x));
}

function toNumber(n: unknown, fallback = 0): number {
  if (typeof n === 'number') {
    return Number.isFinite(n) ? n : fallback;
  }

  if (typeof n === 'string') {
    const num = Number(n.trim());

    return Number.isFinite(num) ? num : fallback;
  }

  return fallback;
}

export function transformEventPayload(src: EditFormData) {
  const { dates, eventInformation, flags, eventSegmentations, blhsAndRates } = src;
  const holidays = toIds(dates?.holidays ?? []);

  const billingEfficiency = toNumber(eventInformation?.billingEfficiency, 0);

  let flagsIds: string[] | null;

  if (flags === null) {
    flagsIds = null;
  } else {
    const allFlags = [
      ...(flags.financial ?? []).map((f) => (typeof f === 'string' ? f : f.flagId)),
      ...(flags.operational ?? []).map((f) => (typeof f === 'string' ? f : f.flagId)),
      ...(flags.commercial ?? []).map((f) => (typeof f === 'string' ? f : f.flagId)),
      ...(flags.other ?? []).map((f) => (typeof f === 'string' ? f : f.flagId)),
    ];

    flagsIds = toIds(allFlags);
  }

  const segment = (eventSegmentations ?? [])
    .map((s) => {
      if (s && s.id && s.lineId && s.dateIn != null && s.tat != null) {
        return {
          id: String(s.id),
          lineId: String(s.lineId),
          dateIn: String(s.dateIn),
          tat: toNumber(s.tat, 0),
          ...(s.comments != null ? { comments: String(s.comments) } : {}),
        };
      }

      return null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const blhs = {
    airframe: toNumber(blhsAndRates?.blhs?.airframe, 0),
    backshop: toNumber(blhsAndRates?.blhs?.backshop, 0),
    engineering: toNumber(blhsAndRates?.blhs?.engineering, 0),
    interior: toNumber(blhsAndRates?.blhs?.interior, 0),
    ndt: toNumber(blhsAndRates?.blhs?.ndt, 0),
    components: toNumber(blhsAndRates?.blhs?.components, 0),
    paint: toNumber(blhsAndRates?.blhs?.paint, 0),
    totalBlhs: toNumber(blhsAndRates?.blhs?.totalBlhs, 0),
  };

  const rates = {
    airframeRate: toNumber(blhsAndRates?.rates?.airframeRate, 0),
    backshopRate: toNumber(blhsAndRates?.rates?.backshopRate, 0),
    engineeringRate: toNumber(blhsAndRates?.rates?.engineeringRate, 0),
    interiorRate: toNumber(blhsAndRates?.rates?.interiorRate, 0),
    ndtRate: toNumber(blhsAndRates?.rates?.ndtRate, 0),
    componentsRate: toNumber(blhsAndRates?.rates?.componentsRate, 0),
    paintRate: toNumber(blhsAndRates?.rates?.paintRate, 0),
    airframeMaterialRate: toNumber(blhsAndRates?.rates?.airframeMaterialRate, 0),
    backshopMaterialRate: toNumber(blhsAndRates?.rates?.backshopMaterialRate, 0),
    componentMaterialRate: toNumber(blhsAndRates?.rates?.componentMaterialRate, 0),
    miscellaneousRate: toNumber(blhsAndRates?.rates?.miscellaneousRate, 0),
    ...(blhsAndRates?.rates && 'rateTemplateId' in blhsAndRates.rates
      ? { rateTemplateId: String(blhsAndRates.rates.rateTemplateId) }
      : {}),
  };

  const tat = toNumber(dates.tat, 0);

  const target = {
    dates: {
      dateIn: dates.dateIn,
      dateOut: dates.dateOut,
      tat,
      holidays,
    },
    eventInformation: {
      isPinned: Boolean(eventInformation.isPinned),
      isHideEventHMS: Boolean(eventInformation.isHideEventHMS),
      customerId: String(eventInformation.customerId),
      checkTypeId: String(eventInformation.checkTypeId),

      tailNumber: String(eventInformation.tailNumberId),

      lineId: String(eventInformation.lineId),

      patternId: eventInformation.patternId ? String(eventInformation.patternId) : null,
      categoryId: String(eventInformation.categoryId),
      workOrder: eventInformation.workOrder !== undefined ? String(eventInformation.workOrder) : undefined,
      customerLine: eventInformation.customerLine !== undefined ? String(eventInformation.customerLine) : undefined,
      billingEfficiency,
    },
    flagsIds,
    eventSegmentations: segment,
    blhsAndRates: {
      blhs,
      rates,
    },
  };

  return target;
}
