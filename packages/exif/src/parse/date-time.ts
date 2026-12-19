import { DateTime, FixedOffsetZone, type Zone } from 'luxon';
import { Constants } from '../constants.js';
import type { TimePrecision } from '../enum.js';
import { isBlank } from './tag-values.js';
import { extractZone } from './zone.js';

export interface ExifDateTime {
  dateTime: DateTime;
  zone?: Zone;
  isZoneInferred: boolean;
  rawValue: string;
  precision: TimePrecision;
}

export const parseExifDateTime = (value: string | undefined) => parseWithFormats(value, Constants.Formats.DateTime);

export const parseStrictExifDateTime = (value: string | undefined) =>
  parseWithFormats(value, Constants.Formats.StrictDateTime);

export const withInferredZone = (value: ExifDateTime, zone: Zone): ExifDateTime => ({
  ...value,
  zone,
  isZoneInferred: true,
  dateTime: atFirstOccurrence(value.dateTime, zone),
});

const atFirstOccurrence = (dateTime: DateTime, zone: Zone) => atOffsetFrom(dateTime, zone, { days: -1 });

export const getSecondOccurrence = (dateTime: DateTime, zone: Zone) => {
  const second = atOffsetFrom(dateTime, zone, { days: 1 }).setZone(zone);
  const isSameWallClock =
    second.toFormat(Constants.Formats.WallClock) === dateTime.toFormat(Constants.Formats.WallClock);
  return isSameWallClock && second.toMillis() !== dateTime.toMillis() ? second : undefined;
};

const atOffsetFrom = (dateTime: DateTime, zone: Zone, shift: { days: number }) => {
  const wallClock = toWallClock(dateTime);
  const offset = zone.offset(wallClock.plus(shift).toMillis());
  return wallClock
    .setZone(FixedOffsetZone.instance(offset), { keepLocalTime: true })
    .setZone(zone, { keepLocalTime: true });
};

export const toWallClock = (dateTime: DateTime) => dateTime.setZone(Constants.Zone.Utc, { keepLocalTime: true });

export const getOwnZone = ({ zone, isZoneInferred }: ExifDateTime) => (isZoneInferred ? undefined : zone);

const parseWithFormats = (
  value: string | undefined,
  formats: readonly { format: string; precision: TimePrecision }[],
): ExifDateTime | undefined => {
  if (value === undefined || isBlank(value)) {
    return;
  }

  const text = value.trim();
  const extracted = extractZone(text);
  for (const { format, precision } of formats) {
    const dateTime = DateTime.fromFormat(extracted?.leftovers ?? text, format, {
      zone: extracted?.zone ?? Constants.Zone.Utc,
    });
    if (dateTime.isValid && !Constants.Time.InvalidYears.has(dateTime.year)) {
      return { dateTime, zone: extracted?.zone, isZoneInferred: false, rawValue: value, precision };
    }
  }
};
