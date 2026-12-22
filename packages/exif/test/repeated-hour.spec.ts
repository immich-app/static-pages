import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveDateTime, type DateTimeInput } from '../src/index.js';

const newInput = (input: Partial<DateTimeInput>, zone: string): DateTimeInput => ({
  tags: { GPSLatitude: 1, GPSLongitude: 1 },
  file: { createdAt: new Date('2026-03-01T00:00:00.000Z'), modifiedAt: new Date('2026-02-01T00:00:00.000Z') },
  now: new Date('2026-11-26T00:00:00.000Z'),
  lookupTimeZone: () => zone,
  ...input,
});

const resolveAt = (clock: string, input: DateTimeInput) => {
  vi.useFakeTimers({ now: new Date(clock) });
  return resolveDateTime(input).dateTimeOriginal.toISOString();
};

describe('repeated hour when clocks go back', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    { zone: 'America/New_York', date: '2023:11:05 01:30:00', expected: '2023-11-05T05:30:00.000Z' },
    { zone: 'Europe/Berlin', date: '2023:10:29 02:30:00', expected: '2023-10-29T00:30:00.000Z' },
  ])('picks the first occurrence for a tag date in $zone', ({ zone, date, expected }) => {
    const input = newInput({ tags: { GPSLatitude: 1, GPSLongitude: 1, DateTimeOriginal: date } }, zone);

    expect([resolveAt('2026-01-15T00:00:00Z', input), resolveAt('2026-07-15T00:00:00Z', input)]).toEqual([
      expected,
      expected,
    ]);
  });

  it.each([
    { zone: 'America/New_York', fileName: 'IMG_20231105_013000.jpg', expected: '2023-11-05T05:30:00.000Z' },
    { zone: 'Europe/Berlin', fileName: 'IMG_20231029_023000.jpg', expected: '2023-10-29T00:30:00.000Z' },
  ])('picks the first occurrence for a filename date in $zone', ({ zone, fileName, expected }) => {
    const input = newInput({ fileName }, zone);

    expect([resolveAt('2026-01-15T00:00:00Z', input), resolveAt('2026-07-15T00:00:00Z', input)]).toEqual([
      expected,
      expected,
    ]);
  });

  it.each([
    { zone: 'America/New_York', date: '2023:03:12 02:30:00', expected: '2023-03-12T07:30:00.000Z' },
    { zone: 'Europe/Berlin', date: '2023:03:26 02:30:00', expected: '2023-03-26T01:30:00.000Z' },
  ])('moves a skipped time forward in $zone', ({ zone, date, expected }) => {
    const input = newInput({ tags: { GPSLatitude: 1, GPSLongitude: 1, DateTimeOriginal: date } }, zone);

    expect([resolveAt('2026-01-15T00:00:00Z', input), resolveAt('2026-07-15T00:00:00Z', input)]).toEqual([
      expected,
      expected,
    ]);
  });

  it.each([
    {
      pass: 'first',
      SubSecDateTimeOriginal: '2024:11:03 01:30:13.749',
      GPSDateTime: '2024:11:03 05:30:12Z',
      expected: '2024-11-03T05:30:13.749Z',
      local: '2024-11-03T01:30:13.749Z',
    },
    {
      pass: 'second',
      SubSecDateTimeOriginal: '2024:11:03 01:30:13.041',
      GPSDateTime: '2024:11:03 06:30:12Z',
      expected: '2024-11-03T06:30:13.041Z',
      local: '2024-11-03T01:30:13.041Z',
    },
  ])(
    'picks the $pass occurrence that gps time confirms',
    ({ SubSecDateTimeOriginal, GPSDateTime, expected, local }) => {
      const tags = {
        MIMEType: 'image/jpeg',
        SubSecDateTimeOriginal,
        GPSDateTime,
        GPSLatitude: 40.76,
        GPSLongitude: -73.99,
        GeolocationTimeZone: 'America/New_York',
      };
      const result = resolveDateTime(newInput({ tags }, 'America/New_York'));

      expect({
        dateTimeOriginal: result.dateTimeOriginal.toISOString(),
        localDateTime: result.localDateTime.toISOString(),
        timeZone: result.timeZone,
      }).toEqual({ dateTimeOriginal: expected, localDateTime: local, timeZone: 'America/New_York' });
    },
  );

  it('keeps the first occurrence when gps time matches neither', () => {
    const tags = {
      MIMEType: 'image/jpeg',
      SubSecDateTimeOriginal: '2024:11:03 01:30:13.041',
      GPSDateTime: '2024:11:01 06:30:12Z',
      GPSLatitude: 40.76,
      GPSLongitude: -73.99,
      GeolocationTimeZone: 'America/New_York',
    };

    expect(resolveDateTime(newInput({ tags }, 'America/New_York')).dateTimeOriginal.toISOString()).toBe(
      '2024-11-03T05:30:13.041Z',
    );
  });
});
