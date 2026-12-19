import type { Zone } from 'luxon';
import { RuleId, RuleSubject, TagSource, TraceReason } from '../enum.js';
import type { RuleEvent } from '../types.js';
import { combineSteps, defineRule } from './rule.js';
import type { DateTimeState, SourceState } from './state.js';

type ZoneFinding = Pick<RuleEvent, 'subject' | 'value' | 'reason' | 'detail'> & { zone?: Zone };

export const defineZoneRule = (
  id: RuleId,
  evaluate: (source: SourceState, state: DateTimeState) => ZoneFinding,
  sources: TagSource[] = [TagSource.Media, TagSource.Sidecar],
) =>
  defineRule(id, (state, rule) => {
    const sourceStates = [state.media, state.sidecar].filter(
      (state): state is SourceState => state !== undefined && sources.includes(state.source),
    );
    return combineSteps(
      sourceStates.map((sourceState) => {
        const { source, inferredZone } = sourceState;
        if (inferredZone) {
          return rule.notApplicable({
            source,
            subject: RuleSubject.Zone,
            reason: TraceReason.ZoneAlreadyInferred,
            detail: { rule: inferredZone.rule },
          });
        }

        const { subject, value, zone, reason, detail } = evaluate(sourceState, state);
        if (zone === undefined) {
          return rule.notApplicable({ source, subject, value, reason, detail });
        }

        const changes = { [source]: { ...sourceState, inferredZone: { rule: rule.id, subject, zone } } };
        return rule.selected({ source, subject, value, reason, detail, result: zone.name }, changes);
      }),
    );
  });
