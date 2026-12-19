import { resolveDateTime, type CoordinateTimeZoneLookup, type DateTimeResult } from '@immich/exif';
import { DateTime } from 'luxon';
import { LookupStatus } from '#lib/exif/enums.js';
import type { EngineInput } from '../input/types';
import { describeTags } from '../trace/tag-usage';
import { fromEngineTrace } from '../trace/timeline';
import type { EngineRun, EngineSummary } from './types';

declare const __EXIF_ENGINE_VERSION__: string;

export const engineVersion = __EXIF_ENGINE_VERSION__;

export type LookupReport = { status: LookupStatus };

type RunOptions = { lookupTimeZone: CoordinateTimeZoneLookup; lookupAvailable: boolean };

export const runEngine = (
  input: EngineInput,
  { lookupTimeZone, lookupAvailable }: RunOptions,
): { run: EngineRun; lookup: LookupReport } => {
  let isLookedUp = false;
  const recordingLookup: CoordinateTimeZoneLookup = (latitude, longitude) => {
    isLookedUp = true;
    return lookupTimeZone(latitude, longitude);
  };

  return {
    run: run(input, recordingLookup),
    lookup: { status: isLookedUp && !lookupAvailable ? LookupStatus.Unavailable : LookupStatus.Ok },
  };
};

const run = (input: EngineInput, lookupTimeZone: CoordinateTimeZoneLookup): EngineRun => {
  try {
    const result = resolveDateTime({ ...input, lookupTimeZone });
    return {
      version: engineVersion,
      summary: toSummary(result),
      events: fromEngineTrace(result.trace),
      tags: describeTags(input, result.trace),
    };
  } catch (error) {
    return { version: engineVersion, error: error instanceof Error ? error.message : String(error), events: [] };
  }
};

const toSummary = (result: DateTimeResult): EngineSummary => ({
  instant: DateTime.fromJSDate(result.dateTimeOriginal, { zone: 'utc' }),
  local: DateTime.fromJSDate(result.localDateTime, { zone: 'utc' }),
  timeZone: result.timeZone,
  dateSource: result.tag,
  timeZoneSource: result.timeZoneSource,
  precision: result.precision,
  confidence: {
    date: result.dateConfidence,
    dateScore: result.dateConfidenceScore,
    dateReasons: result.dateConfidenceReasons,
    timeZone: result.timeZoneConfidence,
    timeZoneScore: result.timeZoneConfidenceScore,
    timeZoneReasons: result.timeZoneConfidenceReasons,
  },
});
