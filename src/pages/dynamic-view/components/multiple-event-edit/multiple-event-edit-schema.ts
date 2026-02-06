import { z } from 'zod';

function nullableNonNegative(field: string) {
  return z
    .number({ coerce: true })
    .nullish()
    .refine((val) => val == null || val >= 0, { message: `${field} must be >= 0` });
}

export const eventSchema = z
  .object({
    tat: nullableNonNegative('tat')
      .refine((val) => val == null || Number.isInteger(val), {
        message: 'tat must be an integer',
      })
      .refine((val) => val == null || val <= 99999, {
        message: 'tat must be ≤ 99999',
      }),

    customerId: z.string({ coerce: true }).nullish(),
    checkTypeId: z.string({ coerce: true }).nullish(),
    patternId: z.string({ coerce: true }).nullish(),
    patterncheck: z.boolean().nullish(),
    categoryId: z.string({ coerce: true }).nullish(),
    additionalInformation: z.string({ coerce: true }).nullish(),

    customerLine: z
      .string({ coerce: true })
      .nullish()
      .refine((val) => val == null || val.length <= 50, {
        message: 'customerLine must be ≤ 50 characters',
      }),

    lineId: z.string({ coerce: true }).nullish(),
    customerLineId: z.string({ coerce: true }).nullish(),

    airframe: nullableNonNegative('airframe'),
    airframeRate: nullableNonNegative('airframeRate'),
    backshop: nullableNonNegative('backshop'),
    backshopRate: nullableNonNegative('backshopRate'),
    engineering: nullableNonNegative('engineering'),
    engineeringRate: nullableNonNegative('engineeringRate'),
    interior: nullableNonNegative('interior'),
    interiorRate: nullableNonNegative('interiorRate'),
    ndt: nullableNonNegative('ndt'),
    ndtRate: nullableNonNegative('ndtRate'),
    components: nullableNonNegative('components'),
    componentsRate: nullableNonNegative('componentsRate'),
    paint: nullableNonNegative('paint'),
    paintRate: nullableNonNegative('paintRate'),
    totalBLHs: nullableNonNegative('totalBLHs'),
    airframeMaterialRate: nullableNonNegative('airframeMaterialRate'),
    backshopMaterialRate: nullableNonNegative('backshopMaterialRate'),
    componentMaterialRate: nullableNonNegative('componentMaterialRate'),
    miscellaneousRate: nullableNonNegative('miscellaneousRate'),
  })
  .superRefine((obj, ctx) => {
    const values = Object.entries(obj)
      .filter(([k]) => k !== 'additionalInformation')
      .map(([_, v]) => v);

    const allUndefined = values.every((val) => val == null);

    if (allUndefined) {
      ctx.addIssue({
        code: 'custom',
        message: 'At least one field must have a value',
      });
    }
  });

export type EventFormValues = z.infer<typeof eventSchema>;
