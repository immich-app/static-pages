import type { DateTime, Zone } from 'luxon';
import type { Confidence, RuleId, TagSource, TraceReason } from '../enum.js';
import type { ExifDateTime } from '../parse/date-time.js';
import type { FilenameDate } from '../parse/filename-date.js';
import type { GpsLocation } from '../parse/gps.js';
import type { DateTimeInput, RuleEvent } from '../types.js';
import type { PreparedTags } from './prepared-tags.js';

export interface ConfidenceAssessment {
  level: Confidence;
  reasons: TraceReason[];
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

interface InferredZone {
  rule: RuleId;
  subject: string;
  zone: Zone;
}

export interface ChosenZone {
  rule: RuleId;
  subject: string;
  zone: Zone;
  name: string;
}

export interface SourceState {
  source: TagSource;
  tags: PreparedTags;
  gps: GpsLocation;
  isVideo: boolean;
  candidates: DateCandidate[];
  inferredZone?: InferredZone;
}

export interface DateTimeState {
  input: DateTimeInput;
  media: SourceState;
  sidecar?: SourceState;
  filenameDate?: FilenameDate;
  selected?: SelectedDate;
  timeZone?: ChosenZone;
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
