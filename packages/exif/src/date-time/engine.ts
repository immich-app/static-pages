import type { Zone } from 'luxon';
import { Constants } from '../constants.js';
import { getOwnZone } from '../parse/date-time.js';
import { parseFilenameDate } from '../parse/filename-date.js';
import { parseGpsLocation } from '../parse/gps.js';
import { TagSource, ZonePrecision } from '../enum.js';
import type { DateTimeInput, DateTimePrecision, DateTimeResult, RawTags, RuleEvent } from '../types.js';
import { collectDateCandidates } from './candidates.js';
import { prepareTags } from './prepared-tags.js';
import type { DateTimeRule, DateTimeState, SelectedDate, SourceState } from './state.js';

export const runRules = (input: DateTimeInput, rules: DateTimeRule[]): DateTimeResult => {
  let state = collectState(input);
  const trace: RuleEvent[] = [];
  for (const rule of rules) {
    const { events, changes } = rule.apply(state);
    trace.push(...events);
    state = { ...state, ...changes };
  }

  return buildResult(state, trace);
};

const collectState = (input: DateTimeInput): DateTimeState => {
  const media = collectSourceState(TagSource.Media, input.tags);
  return {
    input,
    media,
    sidecar: input.sidecarTags ? collectSourceState(TagSource.Sidecar, input.sidecarTags) : undefined,
    filenameDate: parseFilenameDate(input.fileName, media.tags, input.now),
  };
};

const collectSourceState = (source: TagSource, rawTags: RawTags): SourceState => {
  const tags = prepareTags(rawTags);
  const gps = parseGpsLocation(tags);
  return {
    source,
    tags,
    gps,
    isVideo: tags.MIMEType?.startsWith(Constants.Values.VideoMimeTypePrefix) ?? false,
    candidates: collectDateCandidates(tags, gps, source),
    zones: [],
  };
};

const buildResult = (
  { resolved, selected, timeZone, confidence }: DateTimeState,
  trace: RuleEvent[],
): DateTimeResult => {
  if (!resolved) {
    throw new Error('No rule resolved a date');
  }

  if (!confidence?.date || !confidence.timeZone) {
    throw new Error('No rule assessed confidence');
  }

  return {
    dateTimeOriginal: resolved.dateTimeOriginal.toJSDate(),
    localDateTime: resolved.localDateTime.toJSDate(),
    timeZone: timeZone?.name ?? null,
    timeZoneSource: timeZone?.rule ?? null,
    tag: selected?.tag ?? null,
    precision: selected ? getPrecision(selected) : null,
    dateConfidence: confidence.date.level,
    dateConfidenceScore: confidence.date.score,
    dateConfidenceReasons: confidence.date.reasons,
    timeZoneConfidence: confidence.timeZone.level,
    timeZoneConfidenceScore: confidence.timeZone.score,
    timeZoneConfidenceReasons: confidence.timeZone.reasons,
    trace,
  };
};

const getPrecision = ({ value }: SelectedDate): DateTimePrecision => ({
  time: value.precision,
  zone: getZonePrecision(getOwnZone(value)),
});

const getZonePrecision = (zone?: Zone) => {
  if (zone === undefined) {
    return ZonePrecision.None;
  }

  return zone.isUniversal ? ZonePrecision.Offset : ZonePrecision.Named;
};
