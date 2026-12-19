import type { Zone } from 'luxon';
import { Constants } from '../../constants.js';
import { extractZone, isUtcZone, parseZone, shiftOffsetZone } from '../../parse/zone.js';
import { GpsStatus, RuleId, TagSource, TraceReason, ZoneEvidence } from '../../enum.js';
import { findFirst } from '../../find-first.js';
import { findUtcDelta, findVideoLocalCapture } from '../clocks.js';
import { isLocalClockVideo, type PreparedTags } from '../prepared-tags.js';
import { getGeolocationZone, lookUpCoordinates } from '../zone-evidence.js';
import { defineZoneRule } from '../zone-rule.js';

export const immichSidecarZone = defineZoneRule(
  { id: RuleId.ZoneImmichSidecar, evidence: ZoneEvidence.Immich, sources: [TagSource.Sidecar] },
  ({ tags }) => {
    const value = tags[Constants.Tags.ImmichSidecarTimeZone]?.value;
    const zone = parseZone(value);
    if (zone?.isUniversal !== false) {
      return { subject: Constants.Tags.ImmichSidecarTimeZone, value, reason: TraceReason.NotIanaZone };
    }

    return { subject: Constants.Tags.ImmichSidecarTimeZone, value, zone, reason: TraceReason.SetInImmich };
  },
);

export const makerNoteZone = defineZoneRule(
  { id: RuleId.ZoneMakerNote, evidence: ZoneEvidence.MakerNote },
  ({ tags, isVideo }) => {
    const subject = Constants.Tags.NikonTimeZone;
    const value = tags[subject]?.value;
    const zone = extractZone(tags[subject]?.zone)?.zone;
    if (!zone) {
      return { subject, value, reason: TraceReason.NoZoneTag };
    }

    const isDaylightSavings = tags.DaylightSavings === true && Constants.Patterns.NikonMake.test(tags.Make ?? '');
    const adjusted = isDaylightSavings ? shiftOffsetZone(zone, Constants.Zone.NikonDaylightSavingsMinutes) : undefined;
    if (!adjusted) {
      return { subject, value, zone };
    }

    if (isContradictedByFixedOffsets(tags, isVideo, adjusted)) {
      return { subject, value, reason: TraceReason.NikonDaylightSavingsContradicted };
    }

    return { subject, value, zone: adjusted, reason: TraceReason.NikonDaylightSavings };
  },
);

const isContradictedByFixedOffsets = (tags: PreparedTags, isVideo: boolean, zone: Zone) => {
  const offsets = [
    ...Constants.Tags.ExplicitOffset.map((tag) => extractZone(tags[tag]?.zone)?.zone),
    ...Constants.Tags.CapturedAt.map((tag) => getDateValueOffset(tags, tag)),
    findUtcDelta(tags, Constants.Time.UtcClockMaxResidualSeconds).zone,
    isVideo ? findVideoLocalCapture(tags)?.zone : undefined,
  ]
    .filter((found): found is Zone => found?.isUniversal === true)
    .map((found) => found.offset(0));
  return offsets.length > 0 && !offsets.includes(zone.offset(0));
};

const getDateValueOffset = (tags: PreparedTags, tag: (typeof Constants.Tags.CapturedAt)[number]) => {
  const zone = extractZone(tags[tag]?.text)?.zone;
  return zone && !isUtcZone(zone) ? zone : undefined;
};

export const offsetTagZone = defineZoneRule(
  { id: RuleId.ZoneOffsetTag, evidence: ZoneEvidence.Explicit },
  ({ tags }) =>
    findFirst(Constants.Tags.ExplicitOffset, (tag) => {
      const zone = extractZone(tags[tag]?.zone)?.zone;
      return zone ? { subject: tag, value: tags[tag]?.value, zone } : undefined;
    }) ?? { subject: Constants.Tags.ExplicitOffset.join(','), reason: TraceReason.NoZoneTag },
);

export const geolocationTimeZone = defineZoneRule(
  { id: RuleId.ZoneGeolocationTimeZone, evidence: ZoneEvidence.Location },
  ({ tags, gps }) => {
    const subject = Constants.Tags.GeolocationTimeZone;
    const value = tags[subject]?.value;
    if (gps.status !== GpsStatus.Valid) {
      return { subject, value, reason: getGpsReason(gps.status) };
    }

    const zone = getGeolocationZone(tags);
    return zone ? { subject, value, zone } : { subject, value, reason: TraceReason.UnrecognisedZone };
  },
);

export const coordinatesZone = defineZoneRule(
  { id: RuleId.ZoneCoordinates, evidence: ZoneEvidence.Location },
  ({ gps }, { input: { lookupTimeZone } }) => {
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
  },
);

const getGpsReason = (status: GpsStatus.Missing | GpsStatus.Invalid) =>
  status === GpsStatus.Missing ? TraceReason.GpsMissing : TraceReason.GpsInvalid;

export const datestampOffsetZone = defineZoneRule(
  { id: RuleId.ZoneDatestampOffset, evidence: ZoneEvidence.Explicit },
  ({ tags }) =>
    findFirst(Constants.Tags.CapturedAt, (tag) => {
      const zone = getDateValueOffset(tags, tag);
      return zone ? { subject: tag, value: tags[tag]?.value, zone } : undefined;
    }) ?? { subject: Constants.Tags.CapturedAt.join(','), reason: TraceReason.NoDatestampOffset },
);

export const videoCaptureDeltaZone = defineZoneRule(
  { id: RuleId.ZoneVideoCaptureDelta, evidence: ZoneEvidence.UtcClock },
  ({ isVideo, tags }) => {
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
  },
);

export const videoDefaultUtcZone = defineZoneRule(
  { id: RuleId.ZoneVideoDefaultUtc, evidence: ZoneEvidence.VideoDefault },
  ({ isVideo, candidates, tags }) => {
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
  },
);
