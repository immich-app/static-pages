import type { DateTime, Zone } from 'luxon';
import { Constants } from '../constants.js';
import { extractZone, isUtcZone, parseZone, shiftOffsetZone } from '../parse/zone.js';
import { GpsStatus, RuleId, ZoneEvidence } from '../enum.js';
import type { CoordinateTimeZoneLookup } from '../types.js';
import { findUtcDelta, findVideoLocalCapture } from './clocks.js';
import type { PreparedTags } from './prepared-tags.js';
import type { ChosenZone, DateTimeState } from './state.js';

export const compareZoneEvidence = (state: DateTimeState, chosen: ChosenZone, instant: DateTime) => {
  const own = getOwnEvidence(chosen);
  const offset = chosen.zone.offset(instant.toMillis());
  const others = collectZoneEvidence(state).filter(({ evidence }) => evidence !== own);
  const offsets = (zones: Zone[]) => new Set(zones.map((zone) => zone.offset(instant.toMillis())));
  const agree = others.filter(({ zones }) => offsets(zones).has(offset)).map(({ evidence }) => evidence);
  const disagree = others.filter(({ zones }) => !offsets(zones).has(offset)).map(({ evidence }) => evidence);
  return { agree, disagree };
};

export const isNikonDaylightSavingsContradicted = (tags: PreparedTags, isVideo: boolean) => {
  const adjusted = getNikonDaylightSavingsZone(tags);
  const offsets = collectTagZoneEvidence(tags, isVideo)
    .filter(({ evidence }) => evidence !== ZoneEvidence.MakerNote)
    .flatMap(({ zones }) => zones)
    .filter((zone) => zone.isUniversal)
    .map((zone) => zone.offset(0));
  return adjusted !== undefined && offsets.length > 0 && !offsets.includes(adjusted.offset(0));
};

export const getNikonDaylightSavingsZone = (tags: PreparedTags) => {
  const zone = extractZone(tags[Constants.Tags.NikonTimeZone]?.zone)?.zone;
  const isDaylightSavings = tags.DaylightSavings === true && Constants.Patterns.NikonMake.test(tags.Make ?? '');
  return zone && isDaylightSavings ? shiftOffsetZone(zone, Constants.Zone.NikonDaylightSavingsMinutes) : undefined;
};

export const getGeolocationZone = (tags: PreparedTags) => parseZone(tags[Constants.Tags.GeolocationTimeZone]?.value);

export const lookUpCoordinates = (
  { latitude, longitude }: { latitude: number; longitude: number },
  lookupTimeZone: CoordinateTimeZoneLookup,
) => {
  try {
    const lookedUp = lookupTimeZone(latitude, longitude);
    return { lookedUp, zone: parseZone(lookedUp) };
  } catch {
    return { failed: true };
  }
};

export const getDateValueOffset = (tags: PreparedTags, tag: (typeof Constants.Tags.CapturedAt)[number]) => {
  const zone = extractZone(tags[tag]?.text)?.zone;
  return zone && !isUtcZone(zone) ? zone : undefined;
};

export const isMakerNoteZone = ({ rule, subject }: ChosenZone) =>
  rule === RuleId.ZoneOffsetTag && subject === Constants.Tags.NikonTimeZone;

const getOwnEvidence = (chosen: ChosenZone) =>
  isMakerNoteZone(chosen) ? ZoneEvidence.MakerNote : Constants.Confidence.ZoneRuleEvidence[chosen.rule];

const collectZoneEvidence = ({ media, sidecar, input }: DateTimeState) => {
  const tags: PreparedTags = { ...media.tags, ...sidecar?.tags };
  const gps = sidecar?.gps.status === GpsStatus.Valid ? sidecar.gps : media.gps;
  const location =
    getGeolocationZone(tags) ??
    (gps.status === GpsStatus.Valid ? lookUpCoordinates(gps, input.lookupTimeZone).zone : undefined);
  return [
    ...collectTagZoneEvidence(tags, media.isVideo),
    ...(location ? [{ evidence: ZoneEvidence.Location, zones: [location] }] : []),
  ];
};

const collectTagZoneEvidence = (tags: PreparedTags, isVideo: boolean) => {
  const found = [
    {
      evidence: ZoneEvidence.Explicit,
      zones: [
        ...Constants.Tags.ExplicitOffset.map((tag) => extractZone(tags[tag]?.zone)?.zone),
        ...Constants.Tags.CapturedAt.map((tag) => getDateValueOffset(tags, tag)),
      ],
    },
    {
      evidence: ZoneEvidence.MakerNote,
      zones: [getNikonDaylightSavingsZone(tags) ?? extractZone(tags[Constants.Tags.NikonTimeZone]?.zone)?.zone],
    },
    {
      evidence: ZoneEvidence.UtcClock,
      zones: [
        findUtcDelta(tags, Constants.Time.UtcClockMaxResidualSeconds).zone,
        isVideo ? findVideoLocalCapture(tags)?.zone : undefined,
      ],
    },
  ];
  return found
    .map(({ evidence, zones }) => ({ evidence, zones: zones.filter((zone): zone is Zone => zone !== undefined) }))
    .filter(({ zones }) => zones.length > 0);
};
