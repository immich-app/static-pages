import { DateTime } from 'luxon';
import { Constants } from '../../constants.js';
import { Confidence, DateFallback, RuleId, RuleSubject, TimePrecision, TraceReason } from '../../enum.js';
import { toWallClock, type ExifDateTime } from '../../parse/date-time.js';
import type { FileTimes } from '../../types.js';
import { getQuarterHourZone } from '../clocks.js';
import type { PreparedTags } from '../prepared-tags.js';
import { defineRule, getSelectedSource } from '../rule.js';
import type { ConfidenceAssessment, DateCandidate, DateTimeState, SelectedDate } from '../state.js';
import { compareZoneEvidence, isMakerNoteZone } from '../zone-evidence.js';

export const assessDateConfidence = defineRule(RuleId.ConfidenceDate, (state, rule) => {
  const date = toAssessment(getDateReasons(state));
  return rule.selected(
    { subject: RuleSubject.Date, value: state.selected?.tag ?? DateFallback.FileTime, ...toEventFields(date) },
    { confidence: { ...state.confidence, date } },
  );
});

export const assessTimeZoneConfidence = defineRule(RuleId.ConfidenceTimeZone, (state, rule) => {
  const { reasons, agree = [], disagree = [] } = getTimeZoneReasons(state);
  const timeZone = toAssessment(reasons);
  const evidence = {
    ...(agree.length > 0 && { agree: agree.join(',') }),
    ...(disagree.length > 0 && { disagree: disagree.join(',') }),
  };
  const fields = toEventFields(timeZone);
  return rule.selected(
    {
      subject: RuleSubject.Zone,
      value: state.timeZone?.rule,
      ...fields,
      detail: Object.keys(evidence).length > 0 ? { ...fields.detail, ...evidence } : fields.detail,
    },
    { confidence: { ...state.confidence, timeZone } },
  );
});

const toAssessment = (reasons: TraceReason[]): ConfidenceAssessment => {
  const levels = new Set(reasons.map((reason) => Constants.Confidence.ReasonLevel[reason] ?? Confidence.High));
  const level = Constants.Confidence.Order.find((level) => levels.has(level)) ?? Confidence.High;
  return { level, reasons };
};

const toEventFields = ({ level, reasons }: ConfidenceAssessment) => ({
  reason: reasons[0],
  detail: reasons.length > 1 ? { reasons: reasons.join(',') } : undefined,
  result: level,
});

const getDateReasons = (state: DateTimeState): TraceReason[] => {
  const { selected, resolved, input } = state;
  if (!selected || !resolved) {
    return [TraceReason.DateFromFileTime];
  }

  const { tags, candidates } = getSelectedSource(state, selected);
  const reasons = [
    getDateSourceReason(selected.tag),
    selected.value.precision === TimePrecision.Date ? TraceReason.DateOnly : undefined,
    isSentinel(selected.value.dateTime) ? TraceReason.SentinelDate : undefined,
    isReEncoded(tags, resolved.dateTimeOriginal, input.file) ? TraceReason.ReEncodedDate : undefined,
    isContradicted(selected, candidates) ? TraceReason.DateContradicted : undefined,
  ];
  return reasons.filter((reason) => reason !== undefined);
};

const getDateSourceReason = (tag: string) => {
  if (tag === DateFallback.FileName) {
    return TraceReason.DateFromFileName;
  }

  if (Constants.Tags.DateTimeOriginal.some((original) => original === tag)) {
    return;
  }

  return Constants.Confidence.CreateTags.has(tag) ? TraceReason.DateFromCreateTag : TraceReason.DateFromWeakTag;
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

const isContradicted = ({ tag, value }: SelectedDate, candidates: DateCandidate[]) =>
  candidates.some(
    (candidate) =>
      candidate.tag !== tag &&
      Constants.Tags.CapturedAt.some((capturedAt) => capturedAt === candidate.tag) &&
      isDisagreeing(value, candidate),
  );

const isDisagreeing = (value: ExifDateTime, { parsed }: DateCandidate) => {
  if (!parsed) {
    return false;
  }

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

const getTimeZoneReasons = (state: DateTimeState) => {
  const { timeZone, resolved } = state;
  if (!timeZone || !resolved) {
    return { reasons: [TraceReason.NoZone] };
  }

  if (timeZone.rule === RuleId.ZoneImmichSidecar) {
    return { reasons: [] };
  }

  const source = isMakerNoteZone(timeZone)
    ? TraceReason.ZoneFromMakerNote
    : Constants.Confidence.ZoneRuleReason[timeZone.rule];
  const { agree, disagree } = compareZoneEvidence(state, timeZone, resolved.dateTimeOriginal);
  if (disagree.length === 0) {
    return { reasons: agree.length > 0 || source === undefined ? [] : [source], agree, disagree };
  }

  const isHintOnly = disagree.every((evidence) => Constants.Confidence.ZoneHints.has(evidence));
  const reasons = [source, isHintOnly ? TraceReason.ZoneHintDiffers : TraceReason.ZoneContradicted];
  return { reasons: reasons.filter((reason) => reason !== undefined), agree, disagree };
};
