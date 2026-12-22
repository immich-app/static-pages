import { describe, expect, it } from 'vitest';
import { isDateOrZoneTag, pickDateTimeEvidence } from '../src/index.js';

describe(pickDateTimeEvidence.name, () => {
  it('keeps a sidecar zone and drops tags the engine does not read', () => {
    const tags = { TimeZone: 'Asia/Tokyo', DateTimeOriginal: null, MIMEType: 'video/mp4', Rating: 5, Title: 'beach' };

    expect(pickDateTimeEvidence(tags)).toEqual({
      TimeZone: 'Asia/Tokyo',
      DateTimeOriginal: null,
      MIMEType: 'video/mp4',
    });
  });
});

describe(isDateOrZoneTag.name, () => {
  it.each(['DateTimeOriginal', 'OffsetTimeOriginal', 'TimeZone', 'GPSDateTime', 'GPSTimeStamp', 'GeolocationTimeZone'])(
    'accepts %s',
    (tag) => {
      expect(isDateOrZoneTag(tag)).toBe(true);
    },
  );

  it.each(['Make', 'MIMEType', 'GPSLatitude', 'SourceFile'])('rejects %s', (tag) => {
    expect(isDateOrZoneTag(tag)).toBe(false);
  });
});
