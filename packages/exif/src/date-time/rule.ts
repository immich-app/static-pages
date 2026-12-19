import { RuleOutcome, RuleSubject, TagSource, TraceReason, type RuleId } from '../enum.js';
import type { RuleEvent } from '../types.js';
import type { DateTimeRule, DateTimeState, RuleStep, SelectedDate, SourceState } from './state.js';

type EventFields = Omit<RuleEvent, 'rule' | 'outcome'>;

type Decision = (fields: EventFields, changes?: Partial<DateTimeState>) => RuleStep;

interface RuleContext {
  id: RuleId;
  selected: Decision;
  rejected: Decision;
  notApplicable: Decision;
}

export const defineRule = (id: RuleId, apply: (state: DateTimeState, rule: RuleContext) => RuleStep): DateTimeRule => {
  const decide =
    (outcome: RuleOutcome): Decision =>
    ({ source, subject, value, reason, detail, result }, changes) => ({
      events: [{ rule: id, source, subject, value, outcome, reason, detail, result }],
      changes,
    });
  const rule = {
    id,
    selected: decide(RuleOutcome.Selected),
    rejected: decide(RuleOutcome.Rejected),
    notApplicable: decide(RuleOutcome.NotApplicable),
  };
  return { id, apply: (state) => apply(state, rule) };
};

export const defineSelectedDateRule = (
  id: RuleId,
  apply: (state: DateTimeState & { selected: SelectedDate }, rule: RuleContext, source: SourceState) => RuleStep,
) =>
  defineRule(id, (state, rule) => {
    const { selected } = state;
    if (!selected) {
      return rule.notApplicable({ subject: RuleSubject.Date, reason: TraceReason.NoDateSelected });
    }

    return apply({ ...state, selected }, rule, getSelectedSource(state, selected));
  });

export const getSelectedSource = ({ media, sidecar }: DateTimeState, { source }: SelectedDate) =>
  source === TagSource.Sidecar && sidecar ? sidecar : media;

export const combineSteps = (steps: RuleStep[]): RuleStep => ({
  events: steps.flatMap(({ events }) => events),
  changes: Object.assign({}, ...steps.map(({ changes }) => changes)),
});
