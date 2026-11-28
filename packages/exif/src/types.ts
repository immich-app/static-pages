import type { DateTime, Zone } from 'luxon';
import type { z } from 'zod';
import type { preparedTagsSchema } from './date-time/prepared-tags.js';

export type RawTags = Record<string, unknown>;

export type CoordinateTimeZoneLookup = (latitude: number, longitude: number) => string | undefined;

export interface FileTimes {
  createdAt: Date;
  modifiedAt: Date;
  birthtime?: Date;
}

export interface NeighbourAsset {
  dateTimeOriginal: Date;
  localDateTime: Date;
  timeZone: string | null;
  latitude?: number;
  longitude?: number;
}

export interface DateTimeContext {
  neighbours: NeighbourAsset[];
}

export interface DateTimeInput {
  tags: RawTags;
  sidecarTags?: RawTags;
  file: FileTimes;
  fileName?: string;
  lookupTimeZone: CoordinateTimeZoneLookup;
  now?: Date;
  context?: DateTimeContext;
}

export enum TimePrecision {
  Date = 'date',
  Minute = 'minute',
  Second = 'second',
  Subsecond = 'subsecond',
}

export enum DateFallback {
  FileName = 'FileName',
  FileTime = 'FileTime',
}

export enum FilenameClock {
  Utc = 'utc',
  Local = 'local',
  LocalDate = 'local-date',
}

export enum ZonePrecision {
  None = 'none',
  Offset = 'offset',
  Named = 'named',
}

export interface DateTimePrecision {
  time: TimePrecision;
  zone: ZonePrecision;
}

export enum Confidence {
  High = 'high',
  Medium = 'medium',
  Low = 'low',
  None = 'none',
}

export enum ZoneEvidence {
  Explicit = 'explicit',
  MakerNote = 'maker-note',
  UtcClock = 'utc-clock',
  Location = 'location',
}

export interface ConfidenceAssessment {
  level: Confidence;
  reasons: TraceReason[];
}

export enum RuleOutcome {
  Selected = 'selected',
  Rejected = 'rejected',
  NotApplicable = 'not-applicable',
}

export enum RuleId {
  ZoneImmichSidecar = 'zone.immich-sidecar',
  ZoneOffsetTag = 'zone.offset-tag',
  ZoneGeolocationTimeZone = 'zone.geolocation-time-zone',
  ZoneCoordinates = 'zone.coordinates',
  ZoneDatestampOffset = 'zone.datestamp-offset',
  ZoneVideoCaptureDelta = 'zone.video-capture-delta',
  ZoneVideoDefaultUtc = 'zone.video-default-utc',
  ZoneUtcTimestampDeltaGated = 'zone.utc-timestamp-delta-gated',
  ZoneTimestampDeltaGated = 'zone.timestamp-delta-gated',
  ZoneFilenameUtcDelta = 'zone.filename-utc-delta',
  SidecarDateReplacesMedia = 'sidecar.date-replaces-media',
  SidecarMasksMediaTags = 'sidecar.masks-media-tags',
  DateFirstValidTag = 'date.first-valid-tag',
  DateVideoAsUtc = 'date.video-as-utc',
  DateBackfillZone = 'date.backfill-zone',
  DateFilename = 'date.filename',
  ZoneUseInferred = 'zone.use-inferred',
  SidecarZoneOverrides = 'sidecar.zone-overrides',
  ZoneExplicitUtcSuffix = 'zone.explicit-utc-suffix',
  DateAlignToZone = 'date.align-to-zone',
  ZoneImmichSidecarMismatch = 'zone.immich-sidecar-mismatch',
  DateFileTimeFallback = 'date.file-time-fallback',
  ZoneFilenameFileTimeDelta = 'zone.filename-file-time-delta',
  ZoneUtcDeltaOverLocation = 'zone.utc-delta-over-location',
  DateAndroidVideoStart = 'date.android-video-start',
  DateSecondOccurrence = 'date.second-occurrence',
  ConfidenceDate = 'confidence.date',
  ConfidenceTimeZone = 'confidence.time-zone',
}

export enum TraceReason {
  NoDateSelected = 'no-date-selected',
  NoDateTag = 'no-date-tag',
  NoValidDateTag = 'no-valid-date-tag',
  LowerPriority = 'lower-priority',
  Empty = 'empty',
  GpsMissing = 'gps-missing',
  GpsInvalid = 'gps-invalid',
  NotText = 'not-text',
  Binary = 'binary',
  Unparseable = 'unparseable',
  ValueHasZone = 'value-has-zone',
  NotVideo = 'not-video',
  NoZoneInferred = 'no-zone-inferred',
  DateTagSelected = 'date-tag-selected',
  NoFilenameDate = 'no-filename-date',
  FilenamePattern = 'filename-pattern',
  ZoneAlreadyInferred = 'zone-already-inferred',
  NotIanaZone = 'not-iana-zone',
  SetInImmich = 'set-in-immich',
  NikonDaylightSavings = 'nikon-daylight-savings',
  NikonDaylightSavingsContradicted = 'nikon-daylight-savings-contradicted',
  NoZoneTag = 'no-zone-tag',
  UnrecognisedZone = 'unrecognised-zone',
  ZoneLookupFailed = 'zone-lookup-failed',
  LookupUnrecognisedZone = 'lookup-unrecognised-zone',
  NoDatestampOffset = 'no-datestamp-offset',
  NoUtcTimestamp = 'no-utc-timestamp',
  NoZonelessCapture = 'no-zoneless-capture',
  NoTimestampText = 'no-timestamp-text',
  TimestampNotDate = 'timestamp-not-date',
  NotPixelFilename = 'not-pixel-filename',
  QuarterHourResidual = 'quarter-hour-residual',
  OffsetOutOfRange = 'offset-out-of-range',
  NotRealOffset = 'not-real-offset',
  NoSidecarDate = 'no-sidecar-date',
  MediaDatesDropped = 'media-dates-dropped',
  NoSidecarOrDateReplaced = 'no-sidecar-or-date-replaced',
  NoSidecarDateTag = 'no-sidecar-date-tag',
  SidecarHidesMedia = 'sidecar-hides-media',
  NoMediaZoneInferred = 'no-media-zone-inferred',
  NoSidecarZoneInferred = 'no-sidecar-zone-inferred',
  ZoneAlreadyChosen = 'zone-already-chosen',
  NoUtcSuffix = 'no-utc-suffix',
  NoImmichZoneOrOffset = 'no-immich-zone-or-offset',
  OffsetsAgree = 'offsets-agree',
  OffsetsDisagree = 'offsets-disagree',
  DateAlreadyResolved = 'date-already-resolved',
  NotLocalFilename = 'not-local-filename',
  FileTimeIsLocal = 'file-time-is-local',
  NoLocationZone = 'no-location-zone',
  UtcTimestampIsLocal = 'utc-timestamp-is-local',
  LocationZoneDisagrees = 'location-zone-disagrees',
  NotAndroidVideo = 'not-android-video',
  NoDuration = 'no-duration',
  SlowMotion = 'slow-motion',
  AndroidBugDate = 'android-bug-date',
  CaptureTimeIsLocal = 'capture-time-is-local',
  CaptureTimeIsUtc = 'capture-time-is-utc',
  LocalClockVideo = 'local-clock-video',
  LocalTimestampMake = 'local-timestamp-make',
  NotRepeatedHour = 'not-repeated-hour',
  UtcClockDisagrees = 'utc-clock-disagrees',
  DateFromCreateTag = 'date-from-create-tag',
  DateFromWeakTag = 'date-from-weak-tag',
  DateFromFileName = 'date-from-file-name',
  DateFromFileTime = 'date-from-file-time',
  DateOnly = 'date-only',
  SentinelDate = 'sentinel-date',
  ReEncodedDate = 're-encoded-date',
  DateContradicted = 'date-contradicted',
  NoZone = 'no-zone',
  ZoneFromMakerNote = 'zone-from-maker-note',
  ZoneFromLocation = 'zone-from-location',
  ZoneFromUtcClock = 'zone-from-utc-clock',
  ZoneFromUtcSuffix = 'zone-from-utc-suffix',
  ZoneFromFileTime = 'zone-from-file-time',
  ZoneVideoDefault = 'zone-video-default',
  ZoneContradicted = 'zone-contradicted',
  ZoneHintDiffers = 'zone-hint-differs',
}

export type TraceDetail = Record<string, string | number>;

export enum FilenamePattern {
  Pixel = 'pixel',
  Android = 'android',
  Samsung = 'samsung',
  Screenshot = 'screenshot',
  Dropbox = 'dropbox',
  Dji = 'dji',
  Whatsapp = 'whatsapp',
  Spectacle = 'spectacle',
  Xfce = 'xfce',
  AndroidScreenshot = 'android-screenshot',
  Gnome = 'gnome',
  Kazam = 'kazam',
  SnippingTool = 'snipping-tool',
  Firefox = 'firefox',
  MacOs = 'macos',
  Ksnip = 'ksnip',
  Scrot = 'scrot',
  Grim = 'grim',
  Flameshot = 'flameshot',
  Peek = 'peek',
  AndroidScreenRecorder = 'android-screen-recorder',
  Obs = 'obs',
  SimpleScreenRecorder = 'simplescreenrecorder',
}

export enum RuleSubject {
  Date = 'date',
  Zone = 'zone',
  Sidecar = 'sidecar',
  Tags = 'tags',
  File = 'file',
}

export enum TagSource {
  Media = 'media',
  Sidecar = 'sidecar',
}

export interface RuleEvent {
  rule: string;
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
  timeZoneSource: string | null;
  tag: string | null;
  precision: DateTimePrecision | null;
  dateConfidence: Confidence;
  dateConfidenceReasons: TraceReason[];
  timeZoneConfidence: Confidence;
  timeZoneConfidenceReasons: TraceReason[];
  trace: RuleEvent[];
}

export interface TagValue {
  value: unknown;
  text?: string;
  zone?: string | number;
}

export type PreparedTags = z.infer<typeof preparedTagsSchema>;

export interface ExifDateTime {
  dateTime: DateTime;
  zone?: Zone;
  isZoneInferred: boolean;
  rawValue: string;
  precision: TimePrecision;
}

export interface FilenameDate {
  pattern: FilenamePattern;
  clock: FilenameClock;
  value: ExifDateTime;
}

export type GpsLocation =
  | { status: GpsStatus.Missing }
  | { status: GpsStatus.Invalid }
  | { status: GpsStatus.Valid; latitude: number; longitude: number };

export enum GpsStatus {
  Missing = 'missing',
  Invalid = 'invalid',
  Valid = 'valid',
}

export interface CoordinateTags {
  GPSLatitude?: number | string;
  GPSLongitude?: number | string;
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
  source: SourceState;
  value: ExifDateTime;
}

export interface InferredZone {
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

export interface BurstTags {
  BurstID?: string;
  BurstUUID?: string;
  CameraBurstID?: string;
  MediaUniqueID?: string;
}

export interface RegionInfo {
  AppliedToDimensions: {
    W: number;
    H: number;
    Unit: string;
  };
  RegionList: {
    Area: {
      X: number | string;
      Y: number | string;
      W: number | string;
      H: number | string;
      Unit: string;
    };
    Rotation?: number;
    Type?: string;
    Name?: string;
  }[];
}

export interface FaceRegionTags {
  RegionInfo?: RegionInfo;
}

type StringOrNumber = string | number;

export interface KeywordTags {
  TagsList?: StringOrNumber[];
  HierarchicalSubject?: StringOrNumber[];
  Keywords?: StringOrNumber | StringOrNumber[];
}

export interface LensTags {
  LensID?: string;
  LensType?: string;
  LensSpec?: string;
  LensModel?: string | number;
}

export interface BitDepthTags {
  BitsPerSample?: number;
  ComponentBitDepth?: number;
  ImagePixelDepth?: string;
  BitDepth?: number;
  ColorBitDepth?: number;
}

export interface DurationTags {
  Duration?: number | string | { Value: number; Scale?: number };
}

export interface ContainerDirectoryItem {
  Item: {
    Length?: number;
    Mime?: string;
    Padding?: number;
    Semantic?: string;
  };
}

export interface MotionPhotoTags {
  MotionPhoto?: number;
  MicroVideo?: number;
  MicroVideoOffset?: number;
  MotionPhotoVideo?: unknown;
  EmbeddedVideoType?: string;
  EmbeddedVideoFile?: unknown;
  ContainerDirectory?: unknown;
}

export enum ExifOrientation {
  Horizontal = 1,
  MirrorHorizontal = 2,
  Rotate180 = 3,
  MirrorVertical = 4,
  MirrorHorizontalRotate270CW = 5,
  Rotate90CW = 6,
  MirrorHorizontalRotate90CW = 7,
  Rotate270CW = 8,
}

export interface DimensionTags {
  ImageSize?: number | string;
  ImageWidth?: number;
  ImageHeight?: number;
}
