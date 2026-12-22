import { DateTime } from 'luxon';
import { Constants } from '../../constants.js';
import { Confidence, DateEvidence, DateFallback, RuleId, RuleSubject, TimePrecision, TraceReason } from '../../enum.js';
import { toWallClock, type ExifDateTime } from '../../parse/date-time.js';
import type { FileTimes } from '../../types.js';
import { getQuarterHourZone } from '../clocks.js';
import { scoreConfidence } from '../confidence.js';
import type { PreparedTags } from '../prepared-tags.js';
import { defineRule, getSelectedSource } from '../rule.js';
import type { ConfidenceAssessment, DateTimeState } from '../state.js';

export const assessDateConfidence = defineRule(RuleId.ConfidenceDate, (state, rule) => {
  const date = getDateConfidence(state);
  return rule.selected(
    { subject: RuleSubject.Date, value: state.selected?.tag ?? DateFallback.FileTime, ...toEventFields(date) },
    { confidence: { ...state.confidence, date } },
  );
});

export const assessTimeZoneConfidence = defineRule(RuleId.ConfidenceTimeZone, (state, rule) => {
  const timeZone = getTimeZoneConfidence(state);
  return rule.selected(
    { subject: RuleSubject.Zone, value: state.timeZone?.rule, ...toEventFields(timeZone) },
    { confidence: { ...state.confidence, timeZone } },
  );
});

const toEventFields = ({ score, level, reasons, agree, disagree }: ConfidenceAssessment) => ({
  reason: reasons[0],
  detail: {
    score,
    ...(reasons.length > 1 && { reasons: reasons.join(',') }),
    ...(agree.length > 0 && { agree: agree.join(',') }),
    ...(disagree.length > 0 && { disagree: disagree.join(',') }),
  },
  result: level,
});

const getDateConfidence = (state: DateTimeState) => {
  const { selected, resolved, input } = state;
  const kinds = Constants.Confidence.DateKinds;
  const contradicted = TraceReason.DateContradicted;
  if (!selected || !resolved) {
    return scoreConfidence({ own: DateEvidence.FileTime, kinds, votes: [], contradicted });
  }

  const { tags, candidates } = getSelectedSource(state, selected);
  const votes = candidates.flatMap(({ tag, parsed }) =>
    parsed && tag !== selected.tag && Constants.Tags.CapturedAt.some((capturedAt) => capturedAt === tag)
      ? { kind: getDateEvidence(tag), agrees: !isDisagreeing(selected.value, parsed) }
      : [],
  );
  const doubts = (
    [
      [TraceReason.DateOnly, selected.value.precision === TimePrecision.Date],
      [TraceReason.SentinelDate, isSentinel(selected.value.dateTime)],
      [TraceReason.ReEncodedDate, isReEncoded(tags, resolved.dateTimeOriginal, input.file)],
    ] as const
  ).flatMap(([doubt, applies]) => (applies ? doubt : []));
  return scoreConfidence({ own: getDateEvidence(selected.tag), kinds, votes, contradicted, doubts });
};

const getDateEvidence = (tag: string) => {
  if (tag === DateFallback.FileName) {
    return DateEvidence.FileName;
  }

  if (Constants.Tags.DateTimeOriginal.some((original) => original === tag)) {
    return DateEvidence.Original;
  }

  return Constants.Confidence.CreateTags.has(tag) ? DateEvidence.Create : DateEvidence.Other;
};

const isSentinel = (dateTime: DateTime) => {
  const { Month, Day, Hour, MaxMinute } = Constants.Confidence.Sentinel;
  const { year, month, day, hour, minute } = toWallClock(dateTime);
  return year < Constants.Time.MinYear || (month === Month && day === Day && hour === Hour && minute < MaxMinute);
};

const isReEncoded = ({ Encoder, WritingApp }: PreparedTags, dateTimeOriginal: DateTime, file: FileTimes) => {
  const writers = [Encoder, WritingApp].map((value) => value?.split(' ', 1)[0]);
  const deltaSeconds = Math.abs(dateTimeOriginal.diff(DateTime.fromJSDate(file.modifiedAt)).as('seconds'));
  return (
    writers.some((writer) => writer !== undefined && Constants.Confidence.ReEncoders.has(writer)) &&
    deltaSeconds <= Constants.Filename.FileTimeMaxResidualSeconds
  );
};

const isDisagreeing = (value: ExifDateTime, parsed: ExifDateTime) => {
  const isBothZoned = value.zone !== undefined && !value.isZoneInferred && parsed.zone !== undefined;
  const deltaSeconds = isBothZoned
    ? value.dateTime.diff(parsed.dateTime).as('seconds')
    : toWallClock(value.dateTime).diff(toWallClock(parsed.dateTime)).as('seconds');
  const gate = Constants.Time.UtcClockMaxResidualSeconds;
  if (Math.abs(deltaSeconds) <= gate) {
    return false;
  }

  return isBothZoned || getQuarterHourZone(deltaSeconds, gate).zone === undefined;
};

const getTimeZoneConfidence = ({ timeZone, resolved, media, sidecar }: DateTimeState): ConfidenceAssessment => {
  if (!timeZone || !resolved) {
    return { score: 0, level: Confidence.None, reasons: [TraceReason.NoZone], agree: [], disagree: [] };
  }

  const instant = resolved.dateTimeOriginal.toMillis();
  const offset = timeZone.zone.offset(instant);
  const votes = [...media.zones, ...(sidecar?.zones ?? [])].map(({ evidence, zone }) => ({
    kind: evidence,
    agrees: zone.offset(instant) === offset,
  }));
  return scoreConfidence({
    own: timeZone.evidence,
    kinds: Constants.Confidence.ZoneKinds,
    votes,
    contradicted: TraceReason.ZoneContradicted,
  });
};
