import { Constants as ExifConstants, RuleId } from '@immich/exif';
import { FileKind } from '#lib/exif/enums.js';

const exifToolArgs = [
  '-json',
  '-ee',
  '-api',
  'struct=1',
  '-api',
  'geolocation',
  '-api',
  'keepUTCTime',
  '-use',
  'MWG',
  '-ignoreMinorErrors',
  '-GPSLatitude#',
  '-GPSLongitude#',
  '-GPSPosition#',
  '-GeolocationPosition#',
  '-Duration#',
  '-all',
];
const exifToolOutputFile = 'exif.json';
const exifToolCommand = [
  'exiftool',
  ...exifToolArgs.map((arg) => (arg.includes('#') ? `"${arg}"` : arg)),
  'YOUR_FILE',
].join(' ');

export const Constants = {
  Tool: {
    Name: 'Datetime Analyzer',
  },
  Engines: {
    Package: '@immich/exif',
  },
  Tags: {
    SourceFile: 'SourceFile',
  },
  Input: {
    UnknownFileName: 'unknown',
    SidecarExtension: '.xmp',
    ImmichSidecarName: 'sidecar',
    JsonExtension: '.json',
    JsonMimeType: 'application/json',
    FileAccept: '.json,application/json',
  },
  ExifTool: {
    Command: `${exifToolCommand} > ${exifToolOutputFile}`,
    PowerShellCommand: `${exifToolCommand} | Out-File -Encoding utf8 ${exifToolOutputFile}`,
  },
  Evidence: {
    DatePattern: /^\d{4}[:-]\d{2}[:-]\d{2}/,
    FileTimeTags: new Set(['FileModifyDate', 'FileCreateDate']),
    DateTimeZoneTags: new Set<string>([
      ...ExifConstants.Tags.DateTime,
      ...ExifConstants.Tags.CapturedAt,
      ...ExifConstants.Tags.TimeZoneOffset,
      ...ExifConstants.Tags.UtcTimestamp,
      ExifConstants.Tags.ImmichSidecarTimeZone,
      ExifConstants.Tags.GeolocationTimeZone,
      ExifConstants.Tags.TimeStamp,
      'GPSDateStamp',
      'GPSTimeStamp',
    ]),
    SubjectSeparator: /,| - /,
    ZoneChoiceRules: new Set<string>([
      RuleId.ZoneUseInferred,
      RuleId.SidecarZoneOverrides,
      RuleId.ZoneExplicitUtcSuffix,
    ]),
  },
  Texts: {
    Placeholder: /\{(\w+)\}/g,
  },
  FileKinds: [
    { prefix: 'video/', kind: FileKind.Video },
    { prefix: 'image/', kind: FileKind.Photo },
  ],
  Fragment: {
    InputParam: 'input',
    Version: 1,
    MaxDecodedBytes: 1024 * 1024,
  },
  Examples: {
    IdPrefix: 'example-',
  },
  Storage: {
    Prefix: 'immich-exif:v1:',
    IndexKey: 'index',
    InputKeyPrefix: 'input:',
    TooLarge: 'Too large to remember in this browser.',
    Unavailable: 'This browser does not allow remembering files.',
  },
};
