import { Duration } from 'luxon';
import { Constants } from '../../constants.js';
import { withInferredZone } from '../../parse/date-time.js';
import { findVideoLocalCapture } from '../clocks.js';
import { isLocalClockVideo } from '../prepared-tags.js';
import { DateFallback, RuleId, RuleSubject, TagSource, TraceReason } from '../../types.js';
import { combineSteps, defineRule, defineSelectedDateRule } from '../rule.js';

export const selectFirstValidTag = defineRule(RuleId.DateFirstValidTag, ({ media, sidecar }, rule) => {
  const { candidates } = media;
  if (candidates.length === 0) {
    return rule.notApplicable({ subject: RuleSubject.Tags, reason: TraceReason.NoDateTag });
  }

  const winner = candidates.findIndex(({ parsed }) => parsed);
  return combineSteps(
    candidates.map((candidate, index) => {
      const event = { source: candidate.source, subject: candidate.tag, value: candidate.value };
      if (winner !== -1 && index > winner) {
        return rule.notApplicable({
          ...event,
          reason: TraceReason.LowerPriority,
          detail: { tag: candidates[winner].tag },
        });
      }

      if (!candidate.parsed) {
        return rule.rejected({ ...event, reason: candidate.rejection });
      }

      const source = candidate.source === TagSource.Sidecar && sidecar ? sidecar : media;
      return rule.selected(event, { selected: { tag: candidate.tag, source, value: candidate.parsed } });
    }),
  );
});

export const treatVideoAsUtc = defineSelectedDateRule(RuleId.DateVideoAsUtc, ({ selected }, rule) => {
  const subject = selected.tag;
  if (selected.value.zone !== undefined) {
    return rule.notApplicable({ subject, reason: TraceReason.ValueHasZone });
  }

  if (!selected.source.isVideo) {
    return rule.notApplicable({ subject, reason: TraceReason.NotVideo });
  }

  if (isLocalClockVideo(selected.source.tags)) {
    return rule.notApplicable({ subject, reason: TraceReason.LocalClockVideo });
  }

  const capture = findVideoLocalCapture(selected.source.tags);
  if (capture?.tag === subject && capture.zone) {
    return rule.notApplicable({ subject, reason: TraceReason.CaptureTimeIsLocal, detail: { zone: capture.zone.name } });
  }

  return rule.selected(
    { subject, result: Constants.Zone.Utc.name },
    { selected: { ...selected, value: withInferredZone(selected.value, Constants.Zone.Utc) } },
  );
});

export const androidVideoStart = defineSelectedDateRule(RuleId.DateAndroidVideoStart, ({ selected }, rule) => {
  const subject = selected.tag;
  const { isVideo, tags } = selected.source;
  if (!isVideo) {
    return rule.notApplicable({ subject, reason: TraceReason.NotVideo });
  }

  if (
    Constants.Tags.VideoContainerDate.every((tag) => tag !== subject) ||
    Constants.Tags.AndroidVideo.every((tag) => tags[tag] === undefined)
  ) {
    return rule.notApplicable({ subject, reason: TraceReason.NotAndroidVideo });
  }

  const { Duration: duration, AndroidCaptureFPS: captureRate, VideoFrameRate: frameRate } = tags;
  if (!duration) {
    return rule.notApplicable({ subject, reason: TraceReason.NoDuration });
  }

  if (captureRate && frameRate && captureRate > frameRate * Constants.Video.SlowMotionMinRateRatio) {
    return rule.notApplicable({ subject, reason: TraceReason.SlowMotion, detail: { captureRate, frameRate } });
  }

  const dateTime = selected.value.dateTime.minus({
    milliseconds: Math.round(Duration.fromObject({ seconds: duration }).as('milliseconds')),
  });
  return rule.selected(
    {
      subject,
      value: selected.value.rawValue,
      detail: { durationSeconds: duration },
      result: dateTime.toISO() ?? undefined,
    },
    { selected: { ...selected, value: { ...selected.value, dateTime } } },
  );
});

export const backfillZone = defineSelectedDateRule(RuleId.DateBackfillZone, ({ selected }, rule) => {
  const subject = selected.tag;
  if (selected.value.zone !== undefined) {
    return rule.notApplicable({ subject, reason: TraceReason.ValueHasZone });
  }

  const { inferredZone } = selected.source;
  if (!inferredZone) {
    return rule.notApplicable({ subject, reason: TraceReason.NoZoneInferred });
  }

  return rule.selected(
    { subject, result: inferredZone.zone.name },
    { selected: { ...selected, value: withInferredZone(selected.value, inferredZone.zone) } },
  );
});

export const filenameDate = defineRule(RuleId.DateFilename, ({ selected, media, filenameDate: found, input }, rule) => {
  const event = { subject: DateFallback.FileName, value: input.fileName };
  if (selected) {
    return rule.notApplicable({ ...event, reason: TraceReason.DateTagSelected });
  }

  if (!found) {
    return rule.notApplicable({ ...event, reason: TraceReason.NoFilenameDate });
  }

  const zone = found.value.zone === undefined ? media.inferredZone?.zone : undefined;
  const value = zone ? withInferredZone(found.value, zone) : found.value;
  return rule.selected(
    { ...event, reason: TraceReason.FilenamePattern, detail: { pattern: found.pattern, clock: found.clock } },
    { selected: { tag: DateFallback.FileName, source: media, value } },
  );
});
