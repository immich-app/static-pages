import type { Confidence, RuleId, RuleOutcome, TagSource, TimePrecision, TraceReason, ZonePrecision } from './enum.js';

export type RawTags = Record<string, unknown>;

export type CoordinateTimeZoneLookup = (latitude: number, longitude: number) => string | undefined;

export interface FileTimes {
  createdAt: Date;
  modifiedAt: Date;
  birthtime?: Date;
}

export interface DateTimeInput {
  tags: RawTags;
  sidecarTags?: RawTags;
  file: FileTimes;
  fileName?: string;
  lookupTimeZone: CoordinateTimeZoneLookup;
  now?: Date;
}

export interface DateTimePrecision {
  time: TimePrecision;
  zone: ZonePrecision;
}

export type TraceDetail = Record<string, string | number>;

export interface RuleEvent {
  rule: RuleId;
  source?: TagSource;
  subject: string;
  value?: unknown;
  outcome: RuleOutcome;
  reason?: TraceReason;
  detail?: TraceDetail;
  result?: string;
}

export interface DateTimeResult {
  dateTimeOriginal: Date;
  localDateTime: Date;
  timeZone: string | null;
  timeZoneSource: RuleId | null;
  tag: string | null;
  precision: DateTimePrecision | null;
  dateConfidence: Confidence;
  dateConfidenceScore: number;
  dateConfidenceReasons: TraceReason[];
  timeZoneConfidence: Confidence;
  timeZoneConfidenceScore: number;
  timeZoneConfidenceReasons: TraceReason[];
  trace: RuleEvent[];
}
