import { Constants } from '../../constants.js';
import { RuleId, RuleSubject, TraceReason } from '../../enum.js';
import { combineSteps, defineRule } from '../rule.js';
import type { DateCandidate, SourceState } from '../state.js';

export const replaceMediaDatesWithSidecarDate = defineRule(
  RuleId.SidecarDateReplacesMedia,
  ({ media, sidecar }, rule) => {
    const sidecarDate = sidecar && findSidecarDate(sidecar);
    if (!sidecar || !sidecarDate) {
      return rule.notApplicable({ subject: RuleSubject.Sidecar, reason: TraceReason.NoSidecarDate });
    }

    return rule.selected(
      {
        source: sidecar.source,
        subject: sidecarDate.tag,
        value: sidecarDate.value,
        reason: TraceReason.MediaDatesDropped,
      },
      { media: { ...media, candidates: sidecar.candidates, inferredZone: undefined } },
    );
  },
);

export const maskMediaTagsWithSidecarValues = defineRule(RuleId.SidecarMasksMediaTags, ({ media, sidecar }, rule) => {
  if (!sidecar || findSidecarDate(sidecar)) {
    return rule.notApplicable({
      subject: RuleSubject.Sidecar,
      reason: TraceReason.NoSidecarOrDateReplaced,
    });
  }

  const masks = new Map(
    sidecar.candidates.filter((candidate) => canMaskMediaValue(candidate)).map((item) => [item.tag, item]),
  );
  if (masks.size === 0) {
    return rule.notApplicable({ subject: RuleSubject.Sidecar, reason: TraceReason.NoSidecarDateTag });
  }

  const mediaByTag = new Map(media.candidates.map((item) => [item.tag, item]));
  const merged = Constants.Tags.DateTime.map((tag) => masks.get(tag) ?? mediaByTag.get(tag)).filter(
    (item): item is DateCandidate => item !== undefined,
  );
  const steps = Array.from(masks.values(), ({ tag, value, rejection }) =>
    rule.selected({
      source: sidecar.source,
      subject: tag,
      value,
      reason: TraceReason.SidecarHidesMedia,
      detail: { rejection },
    }),
  );
  return { ...combineSteps(steps), changes: { media: { ...media, candidates: merged } } };
});

const findSidecarDate = (sidecar: SourceState) => sidecar.candidates.find(({ parsed }) => parsed);

const canMaskMediaValue = (candidate: DateCandidate): candidate is DateCandidate & { rejection: TraceReason } =>
  candidate.rejection !== undefined &&
  candidate.rejection !== TraceReason.Empty &&
  candidate.rejection !== TraceReason.GpsInvalid;
