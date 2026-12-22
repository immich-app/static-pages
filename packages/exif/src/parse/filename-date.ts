import { DateTime } from 'luxon';
import { Constants } from '../constants.js';
import type { PreparedTags } from '../date-time/prepared-tags.js';
import { FilenameClock, TimePrecision, type FilenamePattern } from '../enum.js';
import { findFirst } from '../find-first.js';
import type { ExifDateTime } from './date-time.js';

export interface FilenameDate {
  pattern: FilenamePattern;
  clock: FilenameClock;
  value: ExifDateTime;
}

export const parseFilenameDate = (
  fileName: string | undefined,
  tags: PreparedTags,
  now?: Date,
): FilenameDate | undefined => {
  if (!fileName) {
    return;
  }

  const normalized = fileName.replaceAll(Constants.Filename.UnicodeSpaces, ' ');
  for (const { name, pattern, formats, clock } of Constants.Filename.Patterns) {
    const match = pattern.exec(normalized);
    if (!match) {
      continue;
    }

    if (clock === FilenameClock.Utc && !isPixel(tags)) {
      return;
    }

    const parsed = findFirst(formats, (format) => {
      const dateTime = DateTime.fromFormat(match[1], format, {
        zone: Constants.Zone.Utc,
        locale: Constants.Filename.Locale,
      });
      return dateTime.isValid ? { dateTime, format } : undefined;
    });
    if (!parsed || !isPlausible(parsed.dateTime, now)) {
      return;
    }

    return {
      pattern: name,
      clock,
      value: {
        dateTime: parsed.dateTime,
        zone: clock === FilenameClock.Utc ? Constants.Zone.Utc : undefined,
        isZoneInferred: false,
        rawValue: fileName,
        precision: getPrecision(parsed.format),
      },
    };
  }
};

const isPixel = ({ Make, Model }: PreparedTags) =>
  (Make === undefined || Constants.Patterns.PixelMake.test(Make)) &&
  (Model === undefined || Constants.Patterns.PixelModel.test(Model));

const isPlausible = (dateTime: DateTime, now?: Date) =>
  dateTime.year >= Constants.Time.MinYear &&
  (now === undefined || dateTime <= DateTime.fromJSDate(now).plus({ hours: Constants.Filename.MaxFutureHours }));

const getPrecision = (format: string) => {
  const tokens = format.replaceAll(Constants.Patterns.FormatLiteral, '');
  if (tokens.includes('S')) {
    return TimePrecision.Subsecond;
  }

  if (tokens.includes('s')) {
    return TimePrecision.Second;
  }

  return tokens.includes('m') ? TimePrecision.Minute : TimePrecision.Date;
};
