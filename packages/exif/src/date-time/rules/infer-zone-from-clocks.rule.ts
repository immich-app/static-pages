import { DateTime, Duration, type Zone } from 'luxon';
import { Constants } from '../../constants.js';
import { parseExifDateTime } from '../../parse/date-time.js';
import { isUtcZone } from '../../parse/zone.js';
import { DateFallback, FilenameClock, GpsStatus, RuleId, TagSource, TraceReason } from '../../types.js';
import { findUtcDelta, findZonelessCapture, getQuarterHourZone, type QuarterHourZone } from '../clocks.js';
import { defineZoneRule } from '../zone-rule.js';
import { findFirst } from './find-first.rule.js';
import { getGeolocationZone, lookUpCoordinates } from '../zone-evidence.js';

export const utcTimestampDeltaZone = defineZoneRule(RuleId.ZoneUtcTimestampDeltaGated, ({ tags }) => {
  const { utcSeconds: _, ...finding } = findUtcDelta(tags, Constants.Time.UtcClockMaxResidualSeconds);
  return finding;
});

export const utcDeltaOverLocationZone = defineZoneRule(
  RuleId.ZoneUtcDeltaOverLocation,
  ({ tags, gps }, { media, input: { lookupTimeZone } }) => {
    if (gps.status !== GpsStatus.Valid) {
      return { subject: Constants.Tags.UtcTimestamp.join(','), reason: TraceReason.NoLocationZone };
    }

    const {
      utcSeconds,
      zone: clockZone,
      ...found
    } = findUtcDelta({ ...media.tags, ...tags }, Constants.Time.UtcClockOverLocationMaxResidualSeconds);
    if (!clockZone || utcSeconds === undefined) {
      return found;
    }

    const event = { subject: found.subject };
    const instant = Duration.fromObject({ seconds: utcSeconds }).as('milliseconds');
    const hasClockOffset = (zone: Zone) => zone.offset(instant) === clockZone.offset(instant);
    const geolocationZone = getGeolocationZone(tags);
    if (geolocationZone && hasClockOffset(geolocationZone)) {
      return { ...event, reason: TraceReason.OffsetsAgree };
    }

    const coordinatesZone = lookUpCoordinates(gps, lookupTimeZone).zone;
    const locationZone = geolocationZone ?? coordinatesZone;
    if (!locationZone) {
      return { ...event, reason: TraceReason.NoLocationZone };
    }

    if (hasClockOffset(locationZone)) {
      return { ...event, reason: TraceReason.OffsetsAgree };
    }

    if (isUtcZone(clockZone)) {
      return { ...event, reason: TraceReason.UtcTimestampIsLocal };
    }

    const zone = coordinatesZone && hasClockOffset(coordinatesZone) ? coordinatesZone : clockZone;
    return { ...event, zone, reason: TraceReason.LocationZoneDisagrees, detail: { zone: locationZone.name } };
  },
);

export const timestampDeltaZone = defineZoneRule(RuleId.ZoneTimestampDeltaGated, ({ tags }) => {
  const subject = Constants.Tags.TimeStamp;
  const value = tags[subject]?.value;
  const text = tags[subject]?.text;
  if (text === undefined) {
    return { subject, value, reason: TraceReason.NoTimestampText };
  }

  const timestamp = parseExifDateTime(text);
  if (!timestamp) {
    return { subject, value, reason: TraceReason.TimestampNotDate };
  }

  const make = tags.Make?.split(' ', 1)[0].toLowerCase() ?? '';
  if (timestamp.zone === undefined && !Constants.Tags.UtcTimestampMakes.has(make)) {
    return { subject, value, reason: TraceReason.LocalTimestampMake, detail: { make } };
  }

  const captured = findFirst(Constants.Tags.CapturedAt, (tag) => {
    const text = tags[tag]?.text;
    const parsed = text === undefined ? undefined : { tag, value: parseExifDateTime(text) };
    return parsed?.value?.zone === undefined ? parsed : undefined;
  });
  if (!captured?.value) {
    return { subject, value, reason: TraceReason.NoZonelessCapture };
  }

  const deltaSeconds = captured.value.dateTime.toUnixInteger() - timestamp.dateTime.toUnixInteger();
  return {
    subject: `${captured.tag} - ${subject}`,
    value,
    ...getQuarterHourZone(deltaSeconds, Constants.Time.UtcClockMaxResidualSeconds),
  };
});

export const filenameUtcDeltaZone = defineZoneRule(
  RuleId.ZoneFilenameUtcDelta,
  ({ tags }, { filenameDate, input: { fileName } }) => {
    const event = { subject: DateFallback.FileName, value: fileName };
    if (filenameDate?.clock !== FilenameClock.Utc) {
      return { ...event, reason: TraceReason.NotPixelFilename };
    }

    const local = findZonelessCapture(tags);
    if (!local) {
      return { ...event, reason: TraceReason.NoZonelessCapture };
    }

    const deltaSeconds = local.seconds - filenameDate.value.dateTime.toUnixInteger();
    return {
      subject: `${local.tag} - ${DateFallback.FileName}`,
      value: fileName,
      ...getQuarterHourZone(deltaSeconds, Constants.Filename.ClockMaxResidualSeconds),
    };
  },
  [TagSource.Media],
);

export const filenameFileTimeDeltaZone = defineZoneRule(
  RuleId.ZoneFilenameFileTimeDelta,
  ({ tags, isVideo }, { selected, filenameDate, input: { fileName, file } }) => {
    const event = { subject: DateFallback.FileName, value: fileName };
    if (selected) {
      return { ...event, reason: TraceReason.DateTagSelected };
    }

    if (filenameDate?.clock !== FilenameClock.Local) {
      return { ...event, reason: TraceReason.NotLocalFilename };
    }

    const modifiedAt = DateTime.fromJSDate(file.modifiedAt);
    const duration = isVideo ? tags.Duration : undefined;
    const fileTimes = [
      { subject: 'modifiedAt', time: modifiedAt },
      ...(duration ? [{ subject: 'modifiedAt - Duration', time: modifiedAt.minus({ seconds: duration }) }] : []),
    ];
    const findings = fileTimes.map(({ subject, time }) => ({
      ...event,
      subject: `${DateFallback.FileName} - ${subject}`,
      ...getFileTimeZone(filenameDate.value.dateTime.diff(time).as('seconds')),
    }));
    return findings.find(({ zone }) => zone) ?? findings[0];
  },
  [TagSource.Media],
);

const getFileTimeZone = (deltaSeconds: number): QuarterHourZone => {
  const found = getQuarterHourZone(deltaSeconds, Constants.Filename.FileTimeMaxResidualSeconds);
  return found.zone && isUtcZone(found.zone)
    ? { reason: TraceReason.FileTimeIsLocal, detail: { deltaSeconds } }
    : found;
};
