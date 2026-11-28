import { z } from 'zod';
import { Constants } from '../constants.js';
import {
  isNil,
  isNumber,
  isString,
  toBoolean,
  toFloat,
  toNonBlankText,
  toText,
  unwrapInvalidUtf8,
} from '../parse/tag-values.js';
import type { PreparedTags, RawTags, TagValue } from '../types.js';

export const prepareTags = (tags: RawTags): PreparedTags => preparedTagsSchema.parse(tags);

export const isLocalClockVideo = ({ HandlerVendorID, CompressorID }: PreparedTags) =>
  HandlerVendorID === Constants.Video.LocalClock.HandlerVendorID &&
  CompressorID === Constants.Video.LocalClock.CompressorID;

export const isDateTimeEvidenceTag = (tag: string) => Object.hasOwn(preparedTagsSchema.shape, tag);

export const pickDateTimeEvidence = (tags: RawTags): RawTags =>
  Object.fromEntries(Object.entries(tags).filter(([tag]) => isDateTimeEvidenceTag(tag)));

const toTagValue = (value: unknown): TagValue => ({
  value,
  text: isString(value) ? value : undefined,
  zone: toZoneInput(value),
});

const toZoneInput = (value: unknown): string | number | undefined => {
  if (Array.isArray(value)) {
    return toZoneInput(value.find((item) => !isNil(item)));
  }

  return isNumber(value) || isString(value) ? value : undefined;
};

const toCoordinate = (value: unknown) => (isNumber(value) ? value : toText(value));

const tagSchema = <Output>(prepare: (value: unknown) => Output) =>
  z
    .unknown()
    .transform((value) => prepare(unwrapInvalidUtf8(value)))
    .optional();

const tagValueSchemas = <Tag extends string>(tags: readonly Tag[]) =>
  Object.fromEntries(tags.map((tag) => [tag, tagSchema(toTagValue)])) as Record<
    Tag,
    ReturnType<typeof tagSchema<TagValue>>
  >;

export const preparedTagsSchema = z.object({
  ...tagValueSchemas([
    ...Constants.Tags.DateTime,
    ...Constants.Tags.CapturedAt,
    ...Constants.Tags.TimeZoneOffset,
    ...Constants.Tags.UtcTimestamp,
    Constants.Tags.ImmichSidecarTimeZone,
    Constants.Tags.GeolocationTimeZone,
    Constants.Tags.TimeStamp,
  ]),
  AndroidCaptureFPS: tagSchema(toFloat),
  AndroidMake: tagSchema(toText),
  AndroidModel: tagSchema(toText),
  AndroidVersion: tagSchema(toText),
  CompressorID: tagSchema(toText),
  DaylightSavings: tagSchema(toBoolean),
  Duration: tagSchema(toFloat),
  Encoder: tagSchema(toText),
  GeolocationDistance: tagSchema(toFloat),
  GeolocationPosition: tagSchema(toText),
  GPSDateStamp: tagSchema(toText),
  GPSLatitude: tagSchema(toCoordinate),
  GPSLatitudeRef: tagSchema(toText),
  GPSLongitude: tagSchema(toCoordinate),
  GPSLongitudeRef: tagSchema(toText),
  GPSPosition: tagSchema(toText),
  GPSTimeStamp: tagSchema(toText),
  HandlerVendorID: tagSchema(toText),
  Make: tagSchema(toNonBlankText),
  MIMEType: tagSchema(toText),
  Model: tagSchema(toNonBlankText),
  VideoFrameRate: tagSchema(toFloat),
  WritingApp: tagSchema(toText),
});
