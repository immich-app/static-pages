import { Duration, type Zone } from 'luxon';
import { Constants } from '../constants.js';
import { parseStrictExifDateTime } from '../parse/date-time.js';
import { getMaxOffsetMinutes, isUtcZone, toOffsetZone } from '../parse/zone.js';
import { TraceReason } from '../enum.js';
import { findFirst } from '../find-first.js';
import type { TraceDetail } from '../types.js';
import type { PreparedTags } from './prepared-tags.js';

interface UtcDelta {
  subject: string;
  utcSeconds?: number;
  zone?: Zone;
  reason?: TraceReason;
  detail?: TraceDetail;
}

export const findUtcDelta = (tags: PreparedTags, maxResidualSeconds: number): UtcDelta => {
  const utc = findUtcTimestamp(tags);
  if (!utc) {
    return { subject: Constants.Tags.UtcTimestamp.join(','), reason: TraceReason.NoUtcTimestamp };
  }

  const local = findZonelessCapture(tags);
  if (!local) {
    return { subject: utc.tag, reason: TraceReason.NoZonelessCapture };
  }

  return {
    subject: `${local.tag} - ${utc.tag}`,
    utcSeconds: utc.seconds,
    ...getQuarterHourZone(local.seconds - utc.seconds, maxResidualSeconds),
  };
};

export const findVideoLocalCapture = (tags: PreparedTags) => {
  const local = findZoneless(Constants.Tags.DateTimeOriginal, tags);
  const container = findZoneless(Constants.Tags.VideoContainerDate, tags);
  if (!local || !container) {
    return;
  }

  const found = getQuarterHourZone(local.seconds - container.seconds, Constants.Time.UtcClockMaxResidualSeconds);
  const zone = found.zone && !isUtcZone(found.zone) ? found.zone : undefined;
  return { tag: local.tag, subject: `${local.tag} - ${container.tag}`, zone };
};

export const findUtcTimestamp = (tags: PreparedTags) =>
  findFirst(Constants.Tags.UtcTimestamp, (tag) => {
    const value = parseStrictExifDateTime(getUtcTimestampText(tags, tag));
    return value && (value.zone === undefined || isUtcZone(value.zone))
      ? { tag, seconds: value.dateTime.toUnixInteger() }
      : undefined;
  });

export const findZonelessCapture = (tags: PreparedTags) => findZoneless(Constants.Tags.CapturedAt, tags);

const findZoneless = (tagNames: readonly (typeof Constants.Tags.CapturedAt)[number][], tags: PreparedTags) =>
  findFirst(tagNames, (tag) => {
    const value = parseStrictExifDateTime(tags[tag]?.text);
    return value && value.zone === undefined ? { tag, seconds: value.dateTime.toUnixInteger() } : undefined;
  });

const getUtcTimestampText = (tags: PreparedTags, tag: (typeof Constants.Tags.UtcTimestamp)[number]) => {
  if (tag !== Constants.Tags.GpsDateStamp) {
    return tags[tag]?.text;
  }

  const { GPSDateStamp: date, GPSTimeStamp: time } = tags;
  return date?.trim() && time?.trim() ? `${date} ${time}` : undefined;
};

export type QuarterHourZone =
  { zone: Zone; reason?: undefined } | { zone?: undefined; reason: TraceReason; detail: TraceDetail };

export const getQuarterHourZone = (deltaSeconds: number, maxResidualSeconds: number): QuarterHourZone => {
  const quarterHours = Math.round(deltaSeconds / Constants.Time.QuarterHour.as('seconds'));
  const offsetMinutes = quarterHours * Constants.Time.QuarterHour.as('minutes');
  const residualSeconds = Math.abs(deltaSeconds - Duration.fromObject({ minutes: offsetMinutes }).as('seconds'));
  if (residualSeconds > maxResidualSeconds) {
    return {
      reason: TraceReason.QuarterHourResidual,
      detail: { residualSeconds, limitSeconds: maxResidualSeconds },
    };
  }

  const maxOffset = Duration.fromObject({ minutes: getMaxOffsetMinutes() });
  if (Math.abs(offsetMinutes) > maxOffset.as('minutes')) {
    return { reason: TraceReason.OffsetOutOfRange, detail: { offsetMinutes, limitHours: maxOffset.as('hours') } };
  }

  const zone = toOffsetZone(offsetMinutes);
  return zone ? { zone } : { reason: TraceReason.NotRealOffset, detail: { offsetMinutes } };
};
