import { DateTime, Duration, type Zone } from 'luxon';
import { Constants } from '../../constants.js';
import { parseExifDateTime } from '../../parse/date-time.js';
import { isUtcZone } from '../../parse/zone.js';
import { DateFallback, FilenameClock, GpsStatus, RuleId, TagSource, TraceReason, ZoneEvidence } from '../../enum.js';
import { findUtcDelta, findZonelessCapture, getQuarterHourZone, type QuarterHourZone } from '../clocks.js';
import { isLocalClockVideo } from '../prepared-tags.js';
import type { SourceState } from '../state.js';
import { getGeolocationZone, lookUpCoordinates } from '../zone-evidence.js';
import { defineZoneRule, type ZoneFinding } from '../zone-rule.js';

export const utcTimestampDeltaZone = defineZoneRule(
  { id: RuleId.ZoneUtcTimestampDeltaGated, evidence: ZoneEvidence.UtcClock },
  (source) => {
    const { utcSeconds: _, ...finding } = findUtcDelta(source.tags, Constants.Time.UtcClockMaxResidualSeconds);
    return ignoreUtcOnUtcClockVideo(source, finding);
  },
);

const ignoreUtcOnUtcClockVideo = ({ isVideo, tags }: SourceState, finding: ZoneFinding): ZoneFinding =>
  isVideo && !isLocalClockVideo(tags) && finding.zone && isUtcZone(finding.zone)
    ? { subject: finding.subject, value: finding.value, reason: TraceReason.CaptureTimeIsUtc }
    : finding;

export const utcDeltaOverLocationZone = defineZoneRule(
  { id: RuleId.ZoneUtcDeltaOverLocation, evidence: ZoneEvidence.UtcClock },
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

export const timestampDeltaZone = defineZoneRule(
  { id: RuleId.ZoneTimestampDeltaGated, evidence: ZoneEvidence.UtcClock },
  (source) => {
    const { tags } = source;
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

    const local = findZonelessCapture(tags);
    if (!local) {
      return { subject, value, reason: TraceReason.NoZonelessCapture };
    }

    return ignoreUtcOnUtcClockVideo(source, {
      subject: `${local.tag} - ${subject}`,
      value,
      ...getQuarterHourZone(
        local.seconds - timestamp.dateTime.toUnixInteger(),
        Constants.Time.UtcClockMaxResidualSeconds,
      ),
    });
  },
);

export const filenameUtcDeltaZone = defineZoneRule(
  { id: RuleId.ZoneFilenameUtcDelta, evidence: ZoneEvidence.UtcClock, sources: [TagSource.Media] },
  (source, { filenameDate, input: { fileName } }) => {
    const { tags } = source;
    const event = { subject: DateFallback.FileName, value: fileName };
    if (filenameDate?.clock !== FilenameClock.Utc) {
      return { ...event, reason: TraceReason.NotPixelFilename };
    }

    const local = findZonelessCapture(tags);
    if (!local) {
      return { ...event, reason: TraceReason.NoZonelessCapture };
    }

    const deltaSeconds = local.seconds - filenameDate.value.dateTime.toUnixInteger();
    return ignoreUtcOnUtcClockVideo(source, {
      subject: `${local.tag} - ${DateFallback.FileName}`,
      value: fileName,
      ...getQuarterHourZone(deltaSeconds, Constants.Filename.ClockMaxResidualSeconds),
    });
  },
);

export const filenameFileTimeDeltaZone = defineZoneRule(
  { id: RuleId.ZoneFilenameFileTimeDelta, evidence: ZoneEvidence.FileTime, sources: [TagSource.Media] },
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
);

const getFileTimeZone = (deltaSeconds: number): QuarterHourZone => {
  const found = getQuarterHourZone(deltaSeconds, Constants.Filename.FileTimeMaxResidualSeconds);
  return found.zone && isUtcZone(found.zone)
    ? { reason: TraceReason.FileTimeIsLocal, detail: { deltaSeconds } }
    : found;
};
