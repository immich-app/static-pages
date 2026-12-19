import { RuleOutcome, TagSource } from '@immich/exif';
import { Constants } from '#lib/exif/constants.js';
import { evidenceLabels, reasonMessages, ruleTitles, voteTexts } from './texts';

type TraceEventLike = {
  rule: string;
  source?: string | null;
  subject: string;
  value?: unknown;
  outcome: string;
  reason?: string | null;
  result?: string | null;
};

type EventDetail = Record<string, string | number>;

type EngineEvent = TraceEventLike & { detail?: EventDetail | null };

export type TimelineEvent = {
  rule: string;
  title: string | null;
  outcome: string;
  sidecar: boolean;
  examined: string;
  result: string | null;
  reason: string | null;
};

export type TimelineStep = { rule: string; title: string | null; outcome: string; events: TimelineEvent[] };

const outcomePriority: string[] = [RuleOutcome.Selected, RuleOutcome.Rejected];

export const fromEngineTrace = (events: EngineEvent[]): TimelineEvent[] =>
  events.map((event) => toTimelineEvent(event, describeEvent(event)));

export const buildTimeline = (events: TimelineEvent[], { showSkipped }: { showSkipped: boolean }) => {
  const isSkipped = ({ outcome }: TimelineEvent) => !outcomePriority.includes(outcome);
  const visible = showSkipped ? events : events.filter((event) => !isSkipped(event));
  return { steps: groupByRule(visible), skippedCount: events.filter((event) => isSkipped(event)).length };
};

const toTimelineEvent = ({ rule, source, subject, value, outcome, result }: TraceEventLike, reason: string | null) => ({
  rule,
  title: ruleTitles[rule] ?? null,
  outcome,
  sidecar: source === TagSource.Sidecar,
  examined: value === undefined || value === null ? subject : `${subject} = ${JSON.stringify(value)}`,
  result: result ?? null,
  reason,
});

const describeEvent = ({ reason, detail }: EngineEvent) => {
  const sentences = [reason && formatReason(reason, detail), ...describeVotes(detail ?? {})].filter(
    (sentence): sentence is string => !!sentence,
  );
  return sentences.length > 0 ? sentences.join(Constants.Texts.SentenceSeparator) : null;
};

const describeVotes = ({ agree, disagree }: EventDetail) => [
  agree !== undefined && fillTemplate(voteTexts.agree, { kinds: formatEvidenceKinds(String(agree)) }),
  disagree !== undefined && fillTemplate(voteTexts.disagree, { kinds: formatEvidenceKinds(String(disagree)) }),
];

const formatEvidenceKinds = (kinds: string) =>
  kinds
    .split(Constants.Texts.EvidenceKindSeparator)
    .map((kind) => evidenceLabels[kind] ?? kind)
    .join(Constants.Texts.ListSeparator);

export const formatReason = (code: string, detail?: EventDetail | null): string => {
  const message = reasonMessages[code];
  if (!message) {
    return code;
  }

  const values = Object.entries(detail ?? {}).map(([name, value]) => [name, formatReason(String(value))]);
  return fillTemplate(message, Object.fromEntries(values));
};

export const fillTemplate = (template: string, values: Record<string, string | undefined>) =>
  template.replaceAll(Constants.Texts.Placeholder, (placeholder, name: string) => values[name] ?? placeholder);

const groupByRule = (events: TimelineEvent[]) => {
  const steps: TimelineStep[] = [];
  for (const event of events) {
    const last = steps.at(-1);
    if (last?.rule === event.rule) {
      last.events.push(event);
      last.outcome = bestOutcome(last.events);
      continue;
    }

    steps.push({ rule: event.rule, title: event.title, outcome: event.outcome, events: [event] });
  }

  return steps;
};

const bestOutcome = (events: TimelineEvent[]) =>
  outcomePriority.find((outcome) => events.some((event) => event.outcome === outcome)) ?? RuleOutcome.NotApplicable;
