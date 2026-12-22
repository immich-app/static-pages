import type { DateTime, Zone } from 'luxon';
import type { Confidence, RuleId, TagSource, TraceReason, ZoneEvidence } from '../enum.js';
import type { ExifDateTime } from '../parse/date-time.js';
import type { FilenameDate } from '../parse/filename-date.js';
import type { GpsLocation } from '../parse/gps.js';
import type { DateTimeInput, RuleEvent } from '../types.js';
import type { PreparedTags } from './prepared-tags.js';

export interface ConfidenceAssessment {
  score: number;
  level: Confidence;
  reasons: TraceReason[];
  agree: string[];
  disagree: string[];
}

export interface DateCandidate {
  source: TagSource;
  tag: string;
  value: unknown;
  parsed?: ExifDateTime;
  rejection?: TraceReason;
}

export interface SelectedDate {
  tag: string;
  source: TagSource;
  value: ExifDateTime;
}

export interface ZoneCandidate {
  rule: RuleId;
  source: TagSource;
  subject: string;
  zone: Zone;
  name: string;
  evidence: ZoneEvidence;
}

export interface SourceState {
  source: TagSource;
  tags: PreparedTags;
  gps: GpsLocation;
  isVideo: boolean;
  candidates: DateCandidate[];
  zones: ZoneCandidate[];
}

export interface DateTimeState {
  input: DateTimeInput;
  media: SourceState;
  sidecar?: SourceState;
  filenameDate?: FilenameDate;
  selected?: SelectedDate;
  timeZone?: ZoneCandidate;
  resolved?: { dateTimeOriginal: DateTime; localDateTime: DateTime };
  confidence?: { date?: ConfidenceAssessment; timeZone?: ConfidenceAssessment };
}

export interface RuleStep {
  events: RuleEvent[];
  changes?: Partial<DateTimeState>;
}

export interface DateTimeRule {
  id: RuleId;
  apply: (state: DateTimeState) => RuleStep;
}
