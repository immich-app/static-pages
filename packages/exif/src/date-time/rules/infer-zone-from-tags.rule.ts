import { Constants } from '../../constants.js';
import { extractZone, parseZone } from '../../parse/zone.js';
import { GpsStatus, RuleId, TagSource, TraceReason } from '../../types.js';
import { findVideoLocalCapture } from '../clocks.js';
import { isLocalClockVideo } from '../prepared-tags.js';
import {
  getDateValueOffset,
  getGeolocationZone,
  getNikonDaylightSavingsZone,
  isNikonDaylightSavingsContradicted,
  lookUpCoordinates,
} from '../zone-evidence.js';
import { defineZoneRule } from '../zone-rule.js';
import { findFirst } from './find-first.rule.js';

export const immichSidecarZone = defineZoneRule(
  RuleId.ZoneImmichSidecar,
  ({ tags }) => {
    const value = tags[Constants.Tags.ImmichSidecarTimeZone]?.value;
    const zone = parseZone(value);
    if (zone?.isUniversal !== false) {
      return { subject: Constants.Tags.ImmichSidecarTimeZone, value, reason: TraceReason.NotIanaZone };
    }

    return { subject: Constants.Tags.ImmichSidecarTimeZone, value, zone, reason: TraceReason.SetInImmich };
  },
  [TagSource.Sidecar],
);

export const offsetTagZone = defineZoneRule(RuleId.ZoneOffsetTag, ({ tags, isVideo }) => {
  const isContradicted = isNikonDaylightSavingsContradicted(tags, isVideo);
  const offsetTags = isContradicted ? Constants.Tags.ExplicitOffset : Constants.Tags.TimeZoneOffset;
  return (
    findFirst(offsetTags, (tag) => {
      const value = tags[tag]?.value;
      const extracted = extractZone(tags[tag]?.zone);
      if (!extracted) {
        return;
      }

      const adjusted = tag === Constants.Tags.NikonTimeZone ? getNikonDaylightSavingsZone(tags) : undefined;
      if (adjusted) {
        return { subject: tag, value, zone: adjusted, reason: TraceReason.NikonDaylightSavings };
      }

      return { subject: tag, value, zone: extracted.zone };
    }) ?? {
      subject: Constants.Tags.TimeZoneOffset.join(','),
      reason: isContradicted ? TraceReason.NikonDaylightSavingsContradicted : TraceReason.NoZoneTag,
    }
  );
});

export const geolocationTimeZone = defineZoneRule(RuleId.ZoneGeolocationTimeZone, ({ tags, gps }) => {
  const subject = Constants.Tags.GeolocationTimeZone;
  const value = tags[subject]?.value;
  if (gps.status !== GpsStatus.Valid) {
    return { subject, value, reason: getGpsReason(gps.status) };
  }

  const zone = getGeolocationZone(tags);
  return zone ? { subject, value, zone } : { subject, value, reason: TraceReason.UnrecognisedZone };
});

export const coordinatesZone = defineZoneRule(RuleId.ZoneCoordinates, ({ gps }, { input: { lookupTimeZone } }) => {
  const subject = 'GPSLatitude,GPSLongitude';
  if (gps.status !== GpsStatus.Valid) {
    return { subject, reason: getGpsReason(gps.status) };
  }

  const value = [gps.latitude, gps.longitude];
  const lookup = lookUpCoordinates(gps, lookupTimeZone);
  if (lookup.failed) {
    return { subject, value, reason: TraceReason.ZoneLookupFailed };
  }

  return lookup.zone
    ? { subject, value, zone: lookup.zone }
    : { subject, value, reason: TraceReason.LookupUnrecognisedZone, detail: { result: String(lookup.lookedUp) } };
});

const getGpsReason = (status: GpsStatus.Missing | GpsStatus.Invalid) =>
  status === GpsStatus.Missing ? TraceReason.GpsMissing : TraceReason.GpsInvalid;

export const datestampOffsetZone = defineZoneRule(
  RuleId.ZoneDatestampOffset,
  ({ tags }) =>
    findFirst(Constants.Tags.CapturedAt, (tag) => {
      const zone = getDateValueOffset(tags, tag);
      return zone ? { subject: tag, value: tags[tag]?.value, zone } : undefined;
    }) ?? { subject: Constants.Tags.CapturedAt.join(','), reason: TraceReason.NoDatestampOffset },
);

export const videoCaptureDeltaZone = defineZoneRule(RuleId.ZoneVideoCaptureDelta, ({ isVideo, tags }) => {
  const subject = Constants.Tags.DateTimeOriginal.join(',');
  if (!isVideo) {
    return { subject, reason: TraceReason.NotVideo };
  }

  const capture = findVideoLocalCapture(tags);
  if (!capture) {
    return { subject, reason: TraceReason.NoZonelessCapture };
  }

  return capture.zone
    ? { subject: capture.subject, zone: capture.zone }
    : { subject: capture.subject, reason: TraceReason.CaptureTimeIsUtc };
});

export const videoDefaultUtcZone = defineZoneRule(RuleId.ZoneVideoDefaultUtc, ({ isVideo, candidates, tags }) => {
  const subject = 'MIMEType';
  if (!isVideo) {
    return { subject, reason: TraceReason.NotVideo };
  }

  if (isLocalClockVideo(tags)) {
    return { subject, reason: TraceReason.LocalClockVideo };
  }

  if (candidates.every(({ parsed }) => !parsed)) {
    return { subject, reason: TraceReason.NoValidDateTag };
  }

  return { subject, zone: Constants.Zone.Utc };
});
