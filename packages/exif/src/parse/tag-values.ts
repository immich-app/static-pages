import { z } from 'zod';
import { Constants } from '../constants.js';

export const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

export const isString = (value: unknown): value is string => typeof value === 'string';

export const isNil = (value: unknown): value is null | undefined => value === null || value === undefined;

export const isBlank = (value: unknown) => isNil(value) || String(value).trim().length === 0;

export const isNilOrPlaceholder = (value: unknown) =>
  isNil(value) || (isString(value) && Constants.Values.Nullish.has(value.trim()));

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  !isNil(value) && typeof value === 'object' && !Array.isArray(value);

export const toText = (value: unknown) => (isNil(value) ? undefined : String(value));

export const toNonBlankText = (value: unknown) => (isBlank(value) ? undefined : String(value));

export const toFloat = (value: unknown) => floatSchema.parse(value);

export const toBoolean = (value: unknown) => booleanSchema.parse(value);

const floatSchema = z
  .preprocess((value) => (typeof value === 'number' ? value : Number.parseFloat(String(value))), z.number())
  .optional()
  .catch(undefined);

const booleanSchema = z
  .union([
    z.boolean(),
    z.preprocess(
      (value) => String(value).trim(),
      z.stringbool({ truthy: [...Constants.Values.Truthy], falsy: [...Constants.Values.Falsy] }),
    ),
  ])
  .optional()
  .catch(undefined);

export const roundToDecimalPlaces = (value: number, places: number) => {
  if (value === 0 || Math.abs(value) < Number.EPSILON) {
    return 0;
  }

  const multiplier = 10 ** places;
  return Math.round(value * multiplier) / multiplier;
};

export const unwrapInvalidUtf8 = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map((item) => unwrapInvalidUtf8(item));
  }

  if (!isPlainObject(value)) {
    return value;
  }

  const invalidUtf8 = invalidUtf8Schema.safeParse(value);
  if (invalidUtf8.success) {
    return invalidUtf8.data;
  }

  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, unwrapInvalidUtf8(item)]));
};

const invalidUtf8Schema = z
  .strictObject({
    [Constants.Values.InvalidUtf8Marker]: z.strictObject({
      replacement: z.string().startsWith(Constants.Values.InvalidUtf8StringPrefix),
      rawBase64: z.string().startsWith(Constants.Values.InvalidUtf8Base64Prefix),
    }),
  })
  .transform((value) =>
    value[Constants.Values.InvalidUtf8Marker].replacement.slice(Constants.Values.InvalidUtf8StringPrefix.length),
  );
