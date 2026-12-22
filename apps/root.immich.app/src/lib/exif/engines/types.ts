import type { Confidence, DateTimePrecision } from '@immich/exif';
import type { DateTime } from 'luxon';
import type { TagReport } from '../trace/tag-usage';
import type { TimelineEvent } from '../trace/timeline';

export type SummaryConfidence = {
  date: Confidence;
  dateScore: number;
  dateReasons: string[];
  timeZone: Confidence;
  timeZoneScore: number;
  timeZoneReasons: string[];
};

export type EngineSummary = {
  instant: DateTime;
  local: DateTime;
  timeZone: string | null;
  dateSource: string | null;
  timeZoneSource: string | null;
  precision: DateTimePrecision | null;
  confidence: SummaryConfidence;
};

export type EngineRun = {
  version: string;
  summary?: EngineSummary;
  error?: string;
  events: TimelineEvent[];
  tags?: TagReport;
};
