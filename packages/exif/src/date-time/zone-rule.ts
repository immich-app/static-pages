import type { Zone } from 'luxon';
import { TagSource, TraceReason, type RuleId, type ZoneEvidence } from '../enum.js';
import type { RuleEvent } from '../types.js';
import { combineSteps, defineRule } from './rule.js';
import type { DateTimeState, SourceState } from './state.js';

export type ZoneFinding = Pick<RuleEvent, 'subject' | 'value' | 'reason' | 'detail'> & { zone?: Zone };

interface ZoneRuleOptions {
  id: RuleId;
  evidence: ZoneEvidence;
  sources?: TagSource[];
}

export const defineZoneRule = (
  { id, evidence, sources = [TagSource.Media, TagSource.Sidecar] }: ZoneRuleOptions,
  evaluate: (source: SourceState, state: DateTimeState) => ZoneFinding,
) =>
  defineRule(id, (state, rule) => {
    const sourceStates = [state.media, state.sidecar].filter(
      (state): state is SourceState => state !== undefined && sources.includes(state.source),
    );
    return combineSteps(
      sourceStates.map((sourceState) => {
        const { source, zones } = sourceState;
        const { subject, value, zone, reason, detail } = evaluate(sourceState, state);
        if (zone === undefined) {
          return rule.notApplicable({ source, subject, value, reason, detail });
        }

        const candidate = { rule: rule.id, source, subject, zone, name: zone.name, evidence };
        const changes = { [source]: { ...sourceState, zones: [...zones, candidate] } };
        const first = zones.at(0);
        if (first) {
          return rule.notApplicable(
            {
              source,
              subject,
              value,
              reason: TraceReason.LowerPriority,
              detail: { ...detail, tag: first.subject },
              result: zone.name,
            },
            changes,
          );
        }

        return rule.selected({ source, subject, value, reason, detail, result: zone.name }, changes);
      }),
    );
  });
