import { describe, expect, it } from 'vitest';
import { resolveDateTime } from '../src/index.js';

const resolve = (tags: Record<string, unknown>) => {
  const { dateTimeOriginal, localDateTime, timeZone } = resolveDateTime({
    tags: { Make: 'NIKON CORPORATION', Model: 'NIKON Z6_3', DaylightSavings: 'Yes', ...tags },
    file: { createdAt: new Date('2026-03-01T00:00:00.000Z'), modifiedAt: new Date('2026-02-01T00:00:00.000Z') },
    lookupTimeZone: () => {
      return;
    },
  });
  return { dateTimeOriginal: dateTimeOriginal.toISOString(), localDateTime: localDateTime.toISOString(), timeZone };
};

const nefInIndiaWithLondonZone = {
  MIMEType: 'image/x-nikon-nef',
  Model: 'NIKON D3200',
  TimeZone: '+00:00',
  DateTimeOriginal: '2025:06:16 23:11:11',
  CreateDate: '2025:06:16 23:11:11',
  TimeCreated: '23:11:11+05:30',
  GPSDateStamp: '2025:06:16',
  GPSTimeStamp: '17:41:11',
  GPSDateTime: '2025:06:16 17:41:11Z',
  GPSLatitude: 10.99,
  GPSLongitude: 77,
  GeolocationTimeZone: 'Asia/Kolkata',
};

describe('zone.offset-tag nikon daylight savings', () => {
  it('adds an hour to the standard time zone', () => {
    expect(resolve({ TimeZone: '-05:00', DateTimeOriginal: '2024:06:29 15:38:53' })).toMatchObject({
      localDateTime: '2024-06-29T15:38:53.000Z',
      timeZone: 'UTC-4',
    });
  });

  it.each([
    { OffsetTimeOriginal: '-04:00', TimeZone: '-05:00 (New York, Toronto, Lima)' },
    { OffsetTimeOriginal: '-04:00' },
    { TimeZoneOffset: -4 },
  ])('keeps an offset that already has daylight savings %o', (tags) => {
    expect(resolve({ ...tags, DateTimeOriginal: '2024:06:29 15:38:53' })).toMatchObject({
      localDateTime: '2024-06-29T15:38:53.000Z',
      timeZone: 'UTC-4',
    });
  });

  it('adds the hour when gps time confirms it', () => {
    const tags = {
      TimeZone: '+00:00',
      DateTimeOriginal: '2015:07:16 15:38:54',
      GPSDateTime: '2015:07:16 14:38:55.88Z',
    };

    expect(resolve(tags)).toMatchObject({ dateTimeOriginal: '2015-07-16T14:38:54.000Z', timeZone: 'UTC+1' });
  });

  it('ignores the camera zone when gps time and the offset in the file contradict it', () => {
    expect(resolve(nefInIndiaWithLondonZone)).toEqual({
      dateTimeOriginal: '2025-06-16T17:41:11.000Z',
      localDateTime: '2025-06-16T23:11:11.000Z',
      timeZone: 'Asia/Kolkata',
    });
  });

  it('ignores the camera zone when an offset in the file contradicts it', () => {
    const tags = { TimeZone: '+05:30', DateTimeOriginal: '2025:06:16 23:11:11', OffsetTimeOriginal: '+05:30' };

    expect(resolve(tags)).toMatchObject({ dateTimeOriginal: '2025-06-16T17:41:11.000Z', timeZone: 'UTC+5:30' });
  });
});
