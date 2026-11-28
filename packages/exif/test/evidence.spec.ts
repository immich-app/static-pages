import { describe, expect, it } from 'vitest';
import { pickDateTimeEvidence } from '../src/index.js';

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
