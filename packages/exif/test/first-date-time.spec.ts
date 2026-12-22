import { describe, expect, it } from 'vitest';
import { resolveDateTime } from '../src/index.js';

const resolve = (tags: Record<string, unknown>) =>
  resolveDateTime({
    tags,
    file: { createdAt: new Date('2099-01-01T00:00:00.000Z'), modifiedAt: new Date('2099-01-01T00:00:00.000Z') },
    lookupTimeZone: () => {
      return;
    },
  });

describe('firstDateTime', () => {
  it('should ignore date-only tags like GPSDateStamp', () => {
    const result = resolve({ GPSDateStamp: '2023:08:08', SonyDateTime2: '2023:07:07 07:00:00' });

    expect(result.tag).toBe('SonyDateTime2');
    expect(result.localDateTime.toISOString()).toBe('2023-07-07T07:00:00.000Z');
  });

  it('should respect full priority order with all date tags present', () => {
    const result = resolve({
      SubSecDateTimeOriginal: '2023:01:01 01:00:00',
      SubSecCreateDate: '2023:02:02 02:00:00',
      SubSecMediaCreateDate: '2023:03:03 03:00:00',
      DateTimeOriginal: '2023:04:04 04:00:00',
      CreateDate: '2023:05:05 05:00:00',
      MediaCreateDate: '2023:06:06 06:00:00',
      CreationDate: '2023:07:07 07:00:00',
      DateTimeCreated: '2023:08:08 08:00:00',
      TimeCreated: '2023:09:09 09:00:00',
      GPSDateTime: '2023:10:10 10:00:00',
      DateTimeUTC: '2023:11:11 11:00:00',
      GPSDateStamp: '2023:12:12',
      SonyDateTime2: '2023:13:13 13:00:00',
      SourceImageCreateTime: '2023:14:14 14:00:00',
    });

    expect(result.tag).toBe('SubSecDateTimeOriginal');
    expect(result.localDateTime.toISOString()).toBe('2023-01-01T01:00:00.000Z');
  });

  it('should handle missing SubSec tags and use available date tags', () => {
    const result = resolve({
      CreationDate: '2023:07:07 07:00:00',
      DateTimeCreated: '2023:08:08 08:00:00',
      TimeCreated: '2023:09:09 09:00:00',
      GPSDateTime: '2023:10:10 10:00:00',
      DateTimeUTC: '2023:11:11 11:00:00',
      GPSDateStamp: '2023:12:12',
      SonyDateTime2: '2023:13:13 13:00:00',
    });

    expect(result.tag).toBe('CreationDate');
    expect(result.localDateTime.toISOString()).toBe('2023-07-07T07:00:00.000Z');
  });

  it('should handle invalid date formats gracefully', () => {
    const result = resolve({
      TimeCreated: 'invalid-date',
      GPSDateTime: '2023:10:10 10:00:00',
      DateTimeUTC: 'also-invalid',
      SonyDateTime2: '2023:13:13 13:00:00',
    });

    expect(result.tag).toBe('GPSDateTime');
    expect(result.localDateTime.toISOString()).toBe('2023-10-10T10:00:00.000Z');
  });

  it('should prefer CreationDate over CreateDate', () => {
    const result = resolve({ CreationDate: '2025:05:24 18:26:20+02:00', CreateDate: '2025:08:27 08:45:40' });

    expect(result.tag).toBe('CreationDate');
    expect(result.dateTimeOriginal.toISOString()).toBe('2025-05-24T16:26:20.000Z');
  });

  it('prefers a corrected DateTimeOriginal over a stale SubSecCreateDate', () => {
    const result = resolve({
      Make: 'NIKON CORPORATION',
      Model: 'NIKON D3200',
      SubSecCreateDate: '2012:05:28 19:27:43.80',
      CreateDate: '2012:05:28 19:27:43.80',
      DateTimeOriginal: '2020:07:01 17:27:43',
      DateTimeCreated: '2020:07:01 17:27:43',
      TimeCreated: '17:27:43',
    });

    expect(result.tag).toBe('DateTimeOriginal');
    expect(result.localDateTime.toISOString()).toBe('2020-07-01T17:27:43.000Z');
  });
});
