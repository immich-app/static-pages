import { Constants } from '../constants.js';
import { parseExifDateTime } from '../parse/date-time.js';
import { isNilOrPlaceholder } from '../parse/tag-values.js';
import { GpsStatus, TagSource, TraceReason } from '../enum.js';
import type { GpsLocation } from '../parse/gps.js';
import type { PreparedTags, TagValue } from './prepared-tags.js';
import type { DateCandidate } from './state.js';

export const collectDateCandidates = (tags: PreparedTags, gps: GpsLocation, source: TagSource): DateCandidate[] =>
  Constants.Tags.DateTime.flatMap((tag) => {
    const prepared = tags[tag];
    if (!prepared) {
      return [];
    }

    const candidate = { source, tag, value: prepared.value };
    const rejection = getRejection(tag, prepared, gps);
    if (rejection) {
      return { ...candidate, rejection };
    }

    const parsed = parseExifDateTime(prepared.text);
    if (!parsed) {
      return { ...candidate, rejection: TraceReason.Unparseable };
    }

    return Constants.Values.AndroidBugDates.has(parsed.dateTime.toFormat(Constants.Formats.WallClock))
      ? { ...candidate, rejection: TraceReason.AndroidBugDate }
      : { ...candidate, parsed };
  });

const getRejection = (tag: string, { value, text }: TagValue, gps: GpsLocation) => {
  if (isNilOrPlaceholder(value)) {
    return TraceReason.Empty;
  }

  if (tag.startsWith(Constants.Tags.GpsPrefix) && gps.status === GpsStatus.Invalid) {
    return TraceReason.GpsInvalid;
  }

  if (text === undefined) {
    return TraceReason.NotText;
  }

  if (Constants.Patterns.BinaryField.test(text)) {
    return TraceReason.Binary;
  }
};
