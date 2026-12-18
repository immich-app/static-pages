import { Constants } from '../../constants.js';
import { RuleId, RuleSubject, TraceReason } from '../../types.js';
import { defineRule, defineSelectedDateRule } from '../rule.js';

export const useInferredZone = defineRule(RuleId.ZoneUseInferred, ({ media: { inferredZone } }, rule) => {
  if (!inferredZone) {
    return rule.notApplicable({ subject: RuleSubject.Zone, reason: TraceReason.NoMediaZoneInferred });
  }

  const { subject, zone, rule: inferredBy } = inferredZone;
  return rule.selected(
    { subject, result: zone.name },
    { timeZone: { rule: inferredBy, subject, zone, name: zone.name } },
  );
});

export const overrideZoneWithSidecarZone = defineRule(RuleId.SidecarZoneOverrides, ({ sidecar }, rule) => {
  if (!sidecar?.inferredZone) {
    return rule.notApplicable({ subject: RuleSubject.Sidecar, reason: TraceReason.NoSidecarZoneInferred });
  }

  const { subject, zone, rule: inferredBy } = sidecar.inferredZone;
  return rule.selected(
    { source: sidecar.source, subject, result: zone.name },
    { timeZone: { rule: inferredBy, subject, zone, name: zone.name } },
  );
});

export const useExplicitUtcSuffix = defineSelectedDateRule(
  RuleId.ZoneExplicitUtcSuffix,
  ({ selected, timeZone }, rule) => {
    const subject = selected.tag;
    const value = selected.value.rawValue;
    if (timeZone) {
      return rule.notApplicable({ subject, reason: TraceReason.ZoneAlreadyChosen });
    }

    if (Constants.Zone.ExplicitUtcSuffixes.every((suffix) => !value.endsWith(suffix))) {
      return rule.notApplicable({ subject, reason: TraceReason.NoUtcSuffix });
    }

    return rule.selected(
      { subject, value, result: Constants.Zone.ExplicitUtc },
      { timeZone: { rule: rule.id, subject, zone: Constants.Zone.Utc, name: Constants.Zone.ExplicitUtc } },
    );
  },
);
