import { describe, expect, it } from 'vitest';
import { resolveDateTime, RuleOutcome, type DateTimeInput } from '../src/index.js';

const media = { DateTimeOriginal: '2020:01:01 10:00:00', OffsetTimeOriginal: '+02:00' };

const newInput = (sidecarTags?: Record<string, unknown>): DateTimeInput => ({
  tags: media,
  sidecarTags,
  file: { createdAt: new Date('2025-03-01T00:00:00.000Z'), modifiedAt: new Date('2025-02-01T00:00:00.000Z') },
  lookupTimeZone: () => {
    return;
  },
});

describe('sidecar rules', () => {
  it('uses the media date and zone without a sidecar', () => {
    const result = resolveDateTime(newInput());

    expect(result).toMatchObject({
      dateTimeOriginal: new Date('2020-01-01T08:00:00.000Z'),
      localDateTime: new Date('2020-01-01T10:00:00.000Z'),
      timeZone: 'UTC+2',
      tag: 'DateTimeOriginal',
    });
  });

  it('replaces the media date and zone with the sidecar date', () => {
    const result = resolveDateTime(newInput({ DateTimeOriginal: '2021:06:01 12:00:00' }));

    expect(result).toMatchObject({
      dateTimeOriginal: new Date('2021-06-01T12:00:00.000Z'),
      localDateTime: new Date('2021-06-01T12:00:00.000Z'),
      timeZone: null,
      tag: 'DateTimeOriginal',
    });
    expect(result.trace).toContainEqual(
      expect.objectContaining({ rule: 'sidecar.date-replaces-media', outcome: RuleOutcome.Selected }),
    );
  });

  it('shifts local time when a sidecar zone overrides a media date with its own zone', () => {
    const result = resolveDateTime(
      newInput({ GPSLatitude: 40.7, GPSLongitude: -74, GeolocationTimeZone: 'America/New_York' }),
    );

    expect(result).toMatchObject({
      dateTimeOriginal: new Date('2020-01-01T08:00:00.000Z'),
      localDateTime: new Date('2020-01-01T03:00:00.000Z'),
      timeZone: 'America/New_York',
      tag: 'DateTimeOriginal',
    });
  });

  it('masks a media date tag with an unparseable sidecar value', () => {
    const result = resolveDateTime({
      ...newInput({ DateTimeOriginal: 'not a date' }),
      tags: { DateTimeOriginal: '2020:01:01 10:00:00', CreateDate: '2019:05:05 05:05:05' },
    });

    expect(result).toMatchObject({
      dateTimeOriginal: new Date('2019-05-05T05:05:05.000Z'),
      localDateTime: new Date('2019-05-05T05:05:05.000Z'),
      timeZone: null,
      tag: 'CreateDate',
    });
  });
});
