import { describe, expect, it } from 'vitest';
import * as api from '../src/index.js';

describe('public api', () => {
  it('exports only the public names', () => {
    expect(Object.keys(api).toSorted()).toEqual([
      'Confidence',
      'DateEvidence',
      'DateFallback',
      'ExifOrientation',
      'FilenameClock',
      'FilenamePattern',
      'GpsStatus',
      'RuleId',
      'RuleOutcome',
      'RuleSubject',
      'TagSource',
      'TimePrecision',
      'TraceReason',
      'ZoneEvidence',
      'ZonePrecision',
      'getAutoStackId',
      'getBitsPerSample',
      'getDuration',
      'getHeifOrientation',
      'getImageDimensions',
      'getLensModel',
      'getMotionPhotoVideo',
      'getNamedZone',
      'getTagList',
      'hasGeo',
      'hasTaggedFaces',
      'isDateOrZoneTag',
      'isDateTimeEvidenceTag',
      'isMotionPhoto',
      'isOrientationSidewards',
      'orientRegionInfo',
      'pickDateTimeEvidence',
      'resolveDateTime',
      'validate',
      'validateRange',
    ]);
  });
});
