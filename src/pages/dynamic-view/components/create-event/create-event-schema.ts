import { t } from 'i18next';
import { z } from 'zod';

export type EventDetails = {
  dateIn?: Date;
  dateOut?: Date;
  laneId?: string;
};

const holidaySchema = z.object({
  value: z.string(),
  name: z.string(),
});

const flagsSchema = z.object({
  value: z.string(),
  name: z.string(),
});

const segmentationSchema = z.object({
  line: z.string(),
  tat: z.number({ coerce: true }).nullish(),
  dateIn: z.date().nullish(),
  comments: z.string().max(100, { message: t('schemas.errors.max-characters', { max: 100 }) }),
});

const defaultErrorMessage = t('schemas.errors.required');

export const eventSchema = z
  .object({
    dateIn: z.date().nullish(),
    dateOut: z.date().nullish(),
    flagsOperational: z.array(z.any()).nullish(),
    tat: z
      .number({ coerce: true })
      .nullish()
      .refine((value) => value !== null, { message: defaultErrorMessage })
      .refine((value) => value && value >= 0, { message: t('schemas.errors.value-must-be-greater-or-equal-than', { min: 1 }) }),
    holidays: z.array(holidaySchema),
    pinEvent: z.boolean().default(true),
    hideEvent: z.boolean().default(false),
    customerCode: z.string().min(1, defaultErrorMessage),
    category: z.string().min(1, defaultErrorMessage),
    pattern: z.string(),
    checkType: z.string().min(1, defaultErrorMessage),
    tailNumber: z.string().min(1, defaultErrorMessage),
    line: z.string().min(1, defaultErrorMessage),
    additionalInformation: z.string(),
    workOrder: z
      .string()
      .min(1, defaultErrorMessage)
      .max(120, { message: t('schemas.errors.max-characters', { max: 120 }) }),
    customerLine: z
      .string()
      .min(1, defaultErrorMessage)
      .max(50, { message: t('schemas.errors.max-characters', { max: 50 }) }),
    billingEfficiency: z
      .union([z.string(), z.number({ coerce: true })])
      .refine(
        (value) => {
          const numValue = typeof value === 'string' ? Number.parseFloat(value) : value;

          return !Number.isNaN(numValue);
        },
        { message: defaultErrorMessage },
      )
      .refine(
        (value) => {
          const numValue = typeof value === 'string' ? Number.parseFloat(value) : value;

          return numValue >= 0;
        },
        { message: t('schemas.errors.value-must-be-less-or-equal-than', { max: 100 }) },
      )
      .nullish(),
    flags: z.array(flagsSchema),
    segmentationList: z.array(segmentationSchema),
    airframe: z.number({ coerce: true }).nullish(),
    airframeRate: z.number({ coerce: true }).nullish(),
    backshop: z.number({ coerce: true }).nullish(),
    backshopRate: z.number({ coerce: true }).nullish(),
    engineering: z.number({ coerce: true }).nullish(),
    engineeringRate: z.number({ coerce: true }).nullish(),
    interior: z.number({ coerce: true }).nullish(),
    interiorRate: z.number({ coerce: true }).nullish(),
    ndt: z.number({ coerce: true }).nullish(),
    ndtRate: z.number({ coerce: true }).nullish(),
    components: z.number({ coerce: true }).nullish(),
    componentsRate: z.number({ coerce: true }).nullish(),
    paint: z.number({ coerce: true }).nullish(),
    paintRate: z.number({ coerce: true }).nullish(),
    totalBLHs: z.number({ coerce: true }).nullish(),
    airframeMaterialRate: z.number({ coerce: true }).nullish(),
    backshopMaterialRate: z.number({ coerce: true }).nullish(),
    componentMaterialRate: z.number({ coerce: true }).nullish(),
    miscellaneousRate: z.number({ coerce: true }).nullish(),
  })
  .refine((data) => data.dateIn !== null, { message: t('schemas.errors.required'), path: ['dateIn'] })
  .refine((data) => data.dateOut !== null, { message: t('schemas.errors.required'), path: ['dateOut'] });

export const defaultSegmentationValues = {
  line: '',
  tat: null,
  dateIn: null,
  comments: '',
};

export const defaultValues: EventFormValues = {
  dateIn: null,
  dateOut: null,
  tat: undefined,
  holidays: [],
  flags: [],
  pinEvent: true,
  hideEvent: false,
  customerCode: '',
  category: '',
  pattern: '',
  checkType: '',
  tailNumber: '',
  line: '',
  additionalInformation: '',
  workOrder: '',
  customerLine: '',
  segmentationList: [defaultSegmentationValues, defaultSegmentationValues],
  billingEfficiency: '100.00',
};

export type EventFormValues = z.infer<typeof eventSchema>;

export default eventSchema;
