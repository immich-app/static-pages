import {
  isDateOrZoneTag,
  isDateTimeEvidenceTag,
  RuleId,
  RuleOutcome,
  TagSource,
  type RawTags,
  type RuleEvent,
} from '@immich/exif';
import { Constants } from '#lib/exif/constants.js';
import { TagStatus } from '#lib/exif/enums.js';
import { isIgnoredDateTag } from '../input/evidence';
import { tagUsageTexts } from './texts';
import { formatReason } from './timeline';

export type TagUsage = { status: TagStatus; note: string };
export type TagRow = { tag: string; value: unknown; usage?: TagUsage; isRelevant: boolean };
export type TagReport = { media: TagRow[]; sidecar?: TagRow[] };

const notRead: TagUsage = { status: TagStatus.NotRead, note: tagUsageTexts.notRead };

export const describeTags = (
  { tags, sidecarTags }: { tags: RawTags; sidecarTags?: RawTags },
  trace: RuleEvent[],
): TagReport => {
  const usage = readUsage(trace);
  const toRows = (source: TagSource, rawTags: RawTags): TagRow[] =>
    Object.entries(rawTags).map(([tag, value]) => {
      if (isDateTimeEvidenceTag(tag)) {
        return { tag, value, usage: usage.get(source, tag), isRelevant: true };
      }

      return isIgnoredDateTag(tag, value)
        ? { tag, value, usage: notRead, isRelevant: true }
        : { tag, value, isRelevant: false };
    });

  return {
    media: toRows(TagSource.Media, tags),
    sidecar: sidecarTags && toRows(TagSource.Sidecar, sidecarTags),
  };
};

const readUsage = (trace: RuleEvent[]) => {
  const dateEvent = trace.find(
    ({ rule, outcome }) => rule === RuleId.DateFirstValidTag && outcome === RuleOutcome.Selected,
  );
  const zoneTags = findZoneTags(trace, dateEvent?.source);
  const dateTag = dateEvent?.source ? toKey(dateEvent.source, dateEvent.subject) : undefined;
  const skipped = findSkipReasons(trace);
  const fallbacks = {
    [TagSource.Media]: findReplacedMediaNote(trace) ?? toSkippedNote(tagUsageTexts.notNeeded),
    [TagSource.Sidecar]: toSkippedNote(tagUsageTexts.notNeeded),
  };

  return {
    get: (source: TagSource, tag: string): TagUsage | undefined => {
      const key = toKey(source, tag);
      const note = usedNotes[`${key === dateTag}:${zoneTags.has(key)}`];
      if (note) {
        return { status: TagStatus.Used, note };
      }

      if (!isDateOrZoneTag(tag)) {
        return;
      }

      return { status: TagStatus.Skipped, note: skipped.get(key)?.note ?? fallbacks[source] };
    },
  };
};

const usedNotes: Record<string, string | undefined> = {
  'true:true': tagUsageTexts.usedForDateAndZone,
  'true:false': tagUsageTexts.usedForDate,
  'false:true': tagUsageTexts.usedForZone,
};

const findZoneTags = (trace: RuleEvent[], dateSource?: TagSource) => {
  const choice = trace.findLast(
    ({ rule, outcome }) => outcome === RuleOutcome.Selected && Constants.Evidence.ZoneChoiceRules.has(rule),
  );
  const source = choice?.source ?? (choice?.rule === RuleId.ZoneUseInferred ? TagSource.Media : dateSource);
  if (!choice || !source) {
    return new Set<string>();
  }

  return new Set(splitSubject(choice.subject).map((tag) => toKey(source, tag)));
};

const findSkipReasons = (trace: RuleEvent[]) => {
  const reasons = new Map<string, { note: string; rank: number }>();
  for (const event of trace) {
    const source = toSkippedSource(event);
    if (!source) {
      continue;
    }

    const tags = splitSubject(event.subject);
    const reason = {
      note: toSkippedNote(event.reason && formatReason(event.reason, event.detail)),
      rank: rankSkipReason(event, tags),
    };
    for (const tag of tags) {
      const key = toKey(source, tag);
      const current = reasons.get(key);
      if (!current || reason.rank > current.rank) {
        reasons.set(key, reason);
      }
    }
  }

  return reasons;
};

const rankSkipReason = ({ result }: RuleEvent, tags: string[]) =>
  (result ? Constants.SkipReasonRank.Finding : 0) + (tags.length === 1 ? Constants.SkipReasonRank.SingleTag : 0);

const toSkippedSource = ({ rule, source, outcome }: RuleEvent) => {
  if (rule === RuleId.SidecarMasksMediaTags && outcome === RuleOutcome.Selected) {
    return TagSource.Media;
  }

  return outcome === RuleOutcome.Selected ? undefined : source;
};

const findReplacedMediaNote = (trace: RuleEvent[]) => {
  const replaced = trace.find(
    ({ rule, outcome }) => rule === RuleId.SidecarDateReplacesMedia && outcome === RuleOutcome.Selected,
  );
  return replaced?.reason ? toSkippedNote(formatReason(replaced.reason, replaced.detail)) : undefined;
};

const toSkippedNote = (reason?: string) => (reason ? `${tagUsageTexts.skipped}: ${reason}` : tagUsageTexts.skipped);

const splitSubject = (subject: string) => subject.split(Constants.Evidence.SubjectSeparator);

const toKey = (source: TagSource, tag: string) => `${source}:${tag}`;
