import { describe, expect, it } from 'vitest';
import {
  resolveDateTime,
  RuleId,
  RuleOutcome,
  rules,
  TraceReason,
  type CoordinateTimeZoneLookup,
  type DateTimeInput,
} from '../src/index.js';

const noTimeZone: CoordinateTimeZoneLookup = () => {
  return;
};

const newInput = (tags: Record<string, unknown>, lookupTimeZone = noTimeZone): DateTimeInput => ({
  tags,
  file: {
    createdAt: new Date('2025-03-01T00:00:00.000Z'),
    modifiedAt: new Date('2025-02-01T00:00:00.000Z'),
    birthtime: new Date('2025-01-01T00:00:00.000Z'),
  },
  lookupTimeZone,
});

describe(resolveDateTime.name, () => {
  it('skips an invalid date and backfills the offset tag zone', () => {
    const result = resolveDateTime(
      newInput({
        DateTimeOriginal: '0000:00:00 00:00:00',
        CreateDate: '2020:01:02 03:04:05',
        OffsetTimeOriginal: '+02:00',
      }),
    );

    expect(result).toMatchObject({
      dateTimeOriginal: new Date('2020-01-02T01:04:05.000Z'),
      localDateTime: new Date('2020-01-02T03:04:05.000Z'),
      timeZone: 'UTC+2',
      timeZoneSource: 'zone.offset-tag',
      tag: 'CreateDate',
      precision: { time: 'second', zone: 'none' },
    });
    expect(result.trace).toContainEqual(
      expect.objectContaining({
        rule: 'date.first-valid-tag',
        subject: 'DateTimeOriginal',
        outcome: RuleOutcome.Rejected,
        reason: TraceReason.Unparseable,
      }),
    );
  });

  it.each([
    { offset: '-12:00', timeZone: 'UTC-12', utc: '2010-01-02T15:04:05.000Z' },
    { offset: '-04:30', timeZone: 'UTC-4:30', utc: '2010-01-02T07:34:05.000Z' },
    { offset: '+11:30', timeZone: 'UTC+11:30', utc: '2010-01-01T15:34:05.000Z' },
  ])('accepts the historical offset $offset', ({ offset, timeZone, utc }) => {
    const result = resolveDateTime(newInput({ DateTimeOriginal: '2010:01:02 03:04:05', OffsetTimeOriginal: offset }));

    expect(result).toMatchObject({ dateTimeOriginal: new Date(utc), timeZone, timeZoneSource: 'zone.offset-tag' });
  });

  it('uses the injected lookup for coordinates without a zone tag', () => {
    const result = resolveDateTime(
      newInput(
        { DateTimeOriginal: '2024:07:01 12:00:00', GPSLatitude: 40.7, GPSLongitude: 74, GPSLongitudeRef: 'West' },
        (latitude, longitude) => (latitude === 40.7 && longitude === -74 ? 'America/New_York' : undefined),
      ),
    );

    expect(result).toMatchObject({
      dateTimeOriginal: new Date('2024-07-01T16:00:00.000Z'),
      localDateTime: new Date('2024-07-01T12:00:00.000Z'),
      timeZone: 'America/New_York',
      timeZoneSource: 'zone.coordinates',
    });
  });

  it('ignores a zone tag naming the local zone', () => {
    const result = resolveDateTime(
      newInput({
        DateTimeOriginal: '2024:07:01 12:00:00',
        GPSLatitude: 40.7,
        GPSLongitude: -74,
        GeolocationTimeZone: 'local',
      }),
    );

    expect(result).toMatchObject({ localDateTime: new Date('2024-07-01T12:00:00.000Z'), timeZone: null });
    expect(result.trace).toContainEqual(
      expect.objectContaining({
        rule: 'zone.geolocation-time-zone',
        outcome: RuleOutcome.NotApplicable,
        reason: TraceReason.UnrecognisedZone,
      }),
    );
  });

  it('falls back to the earliest file time without a date tag', () => {
    const result = resolveDateTime(newInput({ Make: 'Canon' }));

    expect(result).toMatchObject({
      dateTimeOriginal: new Date('2025-01-01T00:00:00.000Z'),
      localDateTime: new Date('2025-01-01T00:00:00.000Z'),
      timeZone: null,
      timeZoneSource: null,
      tag: null,
    });
  });

  it('shows the file time in the inferred zone', () => {
    const result = resolveDateTime(
      newInput({
        MIMEType: 'image/jpeg',
        Make: 'OnePlus',
        Model: 'CPH2653',
        GPSLatitude: 50.08,
        GPSLongitude: 14.44,
        GeolocationTimeZone: 'Europe/Prague',
      }),
    );

    expect(result).toMatchObject({
      dateTimeOriginal: new Date('2025-01-01T00:00:00.000Z'),
      localDateTime: new Date('2025-01-01T01:00:00.000Z'),
      timeZone: 'Europe/Prague',
      tag: null,
    });
  });

  it('does not assume UTC for a video without a valid date', () => {
    const result = resolveDateTime(
      newInput({ MIMEType: 'video/mp4', CreateDate: '0000:00:00 00:00:00', MediaCreateDate: '0000:00:00 00:00:00' }),
    );

    expect(result).toMatchObject({
      dateTimeOriginal: new Date('2025-01-01T00:00:00.000Z'),
      localDateTime: new Date('2025-01-01T00:00:00.000Z'),
      timeZone: null,
      timeZoneSource: null,
    });
  });

  it('reports the explicit UTC suffix as the zone source', () => {
    const result = resolveDateTime(newInput({ DateTimeOriginal: '2024:07:01 12:00:00Z' }));

    expect(result).toMatchObject({
      dateTimeOriginal: new Date('2024-07-01T12:00:00.000Z'),
      timeZone: 'UTC+0',
      timeZoneSource: 'zone.explicit-utc-suffix',
    });
  });

  it('never takes the capture zone from OffsetTime', () => {
    const result = resolveDateTime(
      newInput({
        DateTimeOriginal: '2024:04:23 13:27:55+04:00',
        SubSecDateTimeOriginal: '2024:04:23 13:27:55+04:00',
        OffsetTime: '+02:00',
        OffsetTimeOriginal: '+04:00',
        ModifyDate: '2024:04:23 13:27:55+02:00',
      }),
    );

    expect(result).toMatchObject({
      dateTimeOriginal: new Date('2024-04-23T09:27:55.000Z'),
      localDateTime: new Date('2024-04-23T13:27:55.000Z'),
      timeZone: 'UTC+4',
    });
  });

  it('runs a custom rule list', () => {
    const customRules = rules.filter(({ id }) => id !== RuleId.ZoneExplicitUtcSuffix);

    const result = resolveDateTime(newInput({ DateTimeOriginal: '2020:01:02 03:04:05Z' }), { rules: customRules });

    expect(result).toMatchObject({ dateTimeOriginal: new Date('2020-01-02T03:04:05.000Z'), timeZone: null });
  });
});
