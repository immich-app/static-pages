import { describe, expect, it } from 'vitest';
import { resolveDateTime, RuleOutcome, type DateTimeInput } from '../src/index.js';

const newInput = (input: Partial<DateTimeInput>): DateTimeInput => ({
  tags: {},
  file: { createdAt: new Date('2026-03-01T00:00:00.000Z'), modifiedAt: new Date('2026-02-01T00:00:00.000Z') },
  lookupTimeZone: () => {
    return;
  },
  ...input,
});

describe('zone.immich-sidecar', () => {
  it('keeps the sidecar zone and the date instant and reports the mismatch', () => {
    const result = resolveDateTime(
      newInput({
        tags: { DateTimeOriginal: '2024:07:01 12:00:00', OffsetTimeOriginal: '+01:00' },
        sidecarTags: { DateTimeOriginal: '2024:07:01 12:00:00.000+02:00', TimeZone: 'America/New_York' },
      }),
    );

    expect(result).toMatchObject({
      dateTimeOriginal: new Date('2024-07-01T10:00:00.000Z'),
      localDateTime: new Date('2024-07-01T06:00:00.000Z'),
      timeZone: 'America/New_York',
    });
    expect(result.trace).toContainEqual(
      expect.objectContaining({ rule: 'zone.immich-sidecar', outcome: RuleOutcome.Selected }),
    );
    expect(result.trace).toContainEqual(
      expect.objectContaining({ rule: 'zone.immich-sidecar-mismatch', outcome: RuleOutcome.Rejected }),
    );
  });

  it('applies the sidecar zone to a zone-less sidecar date ahead of GPS', () => {
    const result = resolveDateTime(
      newInput({
        sidecarTags: { DateTimeOriginal: '2024:07:01 12:00:00', TimeZone: 'Asia/Tokyo', GeolocationTimeZone: 'UTC' },
      }),
    );

    expect(result).toMatchObject({
      dateTimeOriginal: new Date('2024-07-01T03:00:00.000Z'),
      localDateTime: new Date('2024-07-01T12:00:00.000Z'),
      timeZone: 'Asia/Tokyo',
      timeZoneSource: 'zone.immich-sidecar',
    });
  });

  it.each(['+02:00', '2', 'UTC+2'])('ignores the non-IANA sidecar value %s', (TimeZone) => {
    const result = resolveDateTime(newInput({ sidecarTags: { TimeZone } }));

    expect(result.trace).toContainEqual(
      expect.objectContaining({ rule: 'zone.immich-sidecar', outcome: RuleOutcome.NotApplicable }),
    );
  });

  it('does not read TimeZone from the media file as an Immich zone', () => {
    const result = resolveDateTime(newInput({ tags: { TimeZone: 'America/New_York' } }));

    expect(result.trace).not.toContainEqual(
      expect.objectContaining({ rule: 'zone.immich-sidecar', outcome: RuleOutcome.Selected }),
    );
  });
});
