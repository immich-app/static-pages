import { Constants } from '../../constants.js';
import { RuleId, RuleSubject, TagSource, TraceReason, ZoneEvidence } from '../../enum.js';
import { defineRule, defineSelectedDateRule } from '../rule.js';

export const useInferredZone = defineRule(RuleId.ZoneUseInferred, ({ media, selected }, rule) => {
  const inferred = media.zones.at(0);
  if (!inferred || selected?.source === TagSource.Sidecar) {
    return rule.notApplicable({ subject: RuleSubject.Zone, reason: TraceReason.NoMediaZoneInferred });
  }

  return rule.selected({ subject: inferred.subject, result: inferred.name }, { timeZone: inferred });
});

export const overrideZoneWithSidecarZone = defineRule(RuleId.SidecarZoneOverrides, ({ sidecar }, rule) => {
  const inferred = sidecar?.zones.at(0);
  if (!inferred) {
    return rule.notApplicable({ subject: RuleSubject.Sidecar, reason: TraceReason.NoSidecarZoneInferred });
  }

  return rule.selected(
    { source: inferred.source, subject: inferred.subject, result: inferred.name },
    { timeZone: inferred },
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
      {
        timeZone: {
          rule: rule.id,
          source: selected.source,
          subject,
          zone: Constants.Zone.Utc,
          name: Constants.Zone.ExplicitUtc,
          evidence: ZoneEvidence.UtcSuffix,
        },
      },
    );
  },
);
