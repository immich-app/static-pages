import type { DateTimeRule } from './state.js';
import { assessDateConfidence, assessTimeZoneConfidence } from './rules/assess-confidence.rule.js';
import { maskMediaTagsWithSidecarValues, replaceMediaDatesWithSidecarDate } from './rules/apply-sidecar.rule.js';
import { overrideZoneWithSidecarZone, useExplicitUtcSuffix, useInferredZone } from './rules/choose-zone.rule.js';
import {
  filenameFileTimeDeltaZone,
  filenameUtcDeltaZone,
  timestampDeltaZone,
  utcDeltaOverLocationZone,
  utcTimestampDeltaZone,
} from './rules/infer-zone-from-clocks.rule.js';
import {
  coordinatesZone,
  datestampOffsetZone,
  geolocationTimeZone,
  immichSidecarZone,
  makerNoteZone,
  offsetTagZone,
  videoCaptureDeltaZone,
  videoDefaultUtcZone,
} from './rules/infer-zone-from-tags.rule.js';
import {
  alignToZone,
  fallBackToFileTimes,
  immichSidecarMismatch,
  secondOccurrenceByUtcClock,
} from './rules/resolve-date.rule.js';
import {
  androidVideoStart,
  backfillZone,
  filenameDate,
  selectFirstValidTag,
  treatVideoAsUtc,
} from './rules/select-date.rule.js';

const phases = {
  InferZone: [
    immichSidecarZone,
    makerNoteZone,
    offsetTagZone,
    utcDeltaOverLocationZone,
    geolocationTimeZone,
    coordinatesZone,
    datestampOffsetZone,
    videoCaptureDeltaZone,
    videoDefaultUtcZone,
    utcTimestampDeltaZone,
    timestampDeltaZone,
    filenameUtcDeltaZone,
  ],
  ApplySidecar: [replaceMediaDatesWithSidecarDate, maskMediaTagsWithSidecarValues],
  SelectDate: [
    selectFirstValidTag,
    treatVideoAsUtc,
    androidVideoStart,
    backfillZone,
    filenameFileTimeDeltaZone,
    filenameDate,
  ],
  ChooseZone: [useInferredZone, overrideZoneWithSidecarZone, useExplicitUtcSuffix],
  Resolve: [secondOccurrenceByUtcClock, alignToZone],
  Check: [immichSidecarMismatch],
  FallBack: [fallBackToFileTimes],
  Assess: [assessDateConfidence, assessTimeZoneConfidence],
} satisfies Record<string, DateTimeRule[]>;

export const rules: DateTimeRule[] = Object.values(phases).flat();
