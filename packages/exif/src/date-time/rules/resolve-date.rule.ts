import { DateTime } from 'luxon';
import { Constants } from '../../constants.js';
import { getOwnZone, getSecondOccurrence, toWallClock } from '../../parse/date-time.js';
import { RuleId, RuleSubject, TraceReason } from '../../enum.js';
import { findUtcTimestamp } from '../clocks.js';
import { defineRule, defineSelectedDateRule } from '../rule.js';

export const secondOccurrenceByUtcClock = defineSelectedDateRule(
  RuleId.DateSecondOccurrence,
  ({ selected }, rule, source) => {
    const { value, tag: subject } = selected;
    const second = value.isZoneInferred && value.zone ? getSecondOccurrence(value.dateTime, value.zone) : undefined;
    if (!second) {
      return rule.notApplicable({ subject, reason: TraceReason.NotRepeatedHour });
    }

    const utc = findUtcTimestamp(source.tags);
    if (!utc) {
      return rule.notApplicable({ subject, reason: TraceReason.NoUtcTimestamp });
    }

    const residualSeconds = Math.abs(second.toUnixInteger() - utc.seconds);
    if (residualSeconds > Constants.Time.UtcClockMaxResidualSeconds) {
      return rule.notApplicable({ subject: `${subject} - ${utc.tag}`, reason: TraceReason.UtcClockDisagrees });
    }

    return rule.selected(
      { subject: `${subject} - ${utc.tag}`, value: value.rawValue, result: second.toISO() ?? undefined },
      { selected: { ...selected, value: { ...value, dateTime: second } } },
    );
  },
);

export const alignToZone = defineSelectedDateRule(RuleId.DateAlignToZone, ({ selected, timeZone }, rule) => {
  const { value, tag } = selected;
  const dateTimeOriginal = value.dateTime.setZone(timeZone?.zone ?? Constants.Zone.Utc);
  const localDateTime = toWallClock(dateTimeOriginal);
  return rule.selected(
    { subject: tag, value: value.rawValue, result: dateTimeOriginal.toISO() ?? undefined },
    { resolved: { dateTimeOriginal, localDateTime } },
  );
});

export const immichSidecarMismatch = defineRule(
  RuleId.ZoneImmichSidecarMismatch,
  ({ sidecar, selected, resolved }, rule) => {
    const zone = sidecar?.inferredZone?.rule === RuleId.ZoneImmichSidecar ? sidecar.inferredZone.zone : undefined;
    const ownZone = selected && getOwnZone(selected.value);
    if (!zone || !ownZone || !resolved) {
      return rule.notApplicable({ subject: RuleSubject.Zone, reason: TraceReason.NoImmichZoneOrOffset });
    }

    const instant = resolved.dateTimeOriginal.toMillis();
    const zoneOffset = zone.offset(instant);
    const ownOffset = ownZone.offset(instant);
    const event = { subject: selected.tag, value: selected.value.rawValue };
    if (zoneOffset === ownOffset) {
      return rule.notApplicable({ ...event, reason: TraceReason.OffsetsAgree });
    }

    return rule.rejected({
      ...event,
      reason: TraceReason.OffsetsDisagree,
      detail: { dateOffsetMinutes: ownOffset, zone: zone.name, zoneOffsetMinutes: zoneOffset },
    });
  },
);

export const fallBackToFileTimes = defineRule(RuleId.DateFileTimeFallback, ({ resolved, timeZone, input }, rule) => {
  if (resolved) {
    return rule.notApplicable({ subject: RuleSubject.File, reason: TraceReason.DateAlreadyResolved });
  }

  const fileTimes = [
    { field: 'createdAt', time: input.file.createdAt.getTime() },
    { field: 'modifiedAt', time: input.file.modifiedAt.getTime() },
    ...(input.file.birthtime?.getTime() ? [{ field: 'birthtime', time: input.file.birthtime.getTime() }] : []),
  ];
  const [earliest] = fileTimes.toSorted((a, b) => a.time - b.time);
  const dateTimeOriginal = DateTime.fromMillis(earliest.time, { zone: timeZone?.zone ?? Constants.Zone.Utc });
  const localDateTime = toWallClock(dateTimeOriginal);
  return rule.selected(
    { subject: earliest.field, result: dateTimeOriginal.toISO() ?? undefined },
    { resolved: { dateTimeOriginal, localDateTime } },
  );
});
