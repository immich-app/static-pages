import { describe, expect, it } from 'vitest';
import { resolveDateTime, type DateTimeInput } from '../src/index.js';

const resolve = (tags: Record<string, unknown>) => {
  const input: DateTimeInput = {
    tags,
    file: { createdAt: new Date('2026-03-01T00:00:00.000Z'), modifiedAt: new Date('2026-02-01T00:00:00.000Z') },
    lookupTimeZone: () => {
      return;
    },
  };
  const { dateTimeOriginal, localDateTime, timeZone } = resolveDateTime(input);
  return { dateTimeOriginal: dateTimeOriginal.toISOString(), localDateTime: localDateTime.toISOString(), timeZone };
};

describe('zone.utc-timestamp-delta-gated', () => {
  it('accepts GPS time 299 seconds from a quarter hour', () => {
    expect(resolve({ DateTimeOriginal: '2024:06:01 14:04:59', GPSDateTime: '2024:06:01 12:00:00Z' })).toEqual({
      dateTimeOriginal: '2024-06-01T12:04:59.000Z',
      localDateTime: '2024-06-01T14:04:59.000Z',
      timeZone: 'UTC+2',
    });
  });

  it('rejects GPS time 301 seconds from a quarter hour', () => {
    expect(resolve({ DateTimeOriginal: '2024:06:01 14:05:01', GPSDateTime: '2024:06:01 12:00:00Z' })).toEqual({
      dateTimeOriginal: '2024-06-01T14:05:01.000Z',
      localDateTime: '2024-06-01T14:05:01.000Z',
      timeZone: null,
    });
  });

  it('rejects an offset beyond 14 hours', () => {
    const result = resolve({ DateTimeOriginal: '2024:06:02 04:15:00', GPSDateTime: '2024:06:01 14:00:00Z' });

    expect(result.timeZone).toBeNull();
  });
});

describe('zone.timestamp-delta-gated', () => {
  it('accepts a TimeStamp 299 seconds from a quarter hour', () => {
    const tags = { Make: 'SAMSUNG', DateTimeOriginal: '2024:09:06 15:45:41', TimeStamp: '2024:09:06 19:50:40Z' };

    expect(resolve(tags)).toEqual({
      dateTimeOriginal: '2024-09-06T19:45:41.000Z',
      localDateTime: '2024-09-06T15:45:41.000Z',
      timeZone: 'UTC-4',
    });
  });

  it('skips a capture tag that is not a date', () => {
    const result = resolve({
      Make: 'SAMSUNG',
      SubSecCreateDate: '0000:00:00 00:00:00',
      DateTimeOriginal: '2024:09:06 15:45:41',
      TimeStamp: '2024:09:06 19:50:40Z',
    });

    expect(result.timeZone).toBe('UTC-4');
  });

  it('rejects a TimeStamp 301 seconds from a quarter hour', () => {
    const result = resolve({
      Make: 'SAMSUNG',
      DateTimeOriginal: '2024:09:06 15:45:41',
      TimeStamp: '2024:09:06 19:50:42Z',
    });

    expect(result.timeZone).toBeNull();
  });

  it('keeps every tag when TimeStamp is not text', () => {
    expect(resolve({ DateTimeOriginal: '2020:01:02 03:04:05', TimeStamp: 1_577_934_245 })).toEqual({
      dateTimeOriginal: '2020-01-02T03:04:05.000Z',
      localDateTime: '2020-01-02T03:04:05.000Z',
      timeZone: null,
    });
  });

  it.each([
    {
      Make: 'Canon',
      Model: 'Canon EOS 1000D',
      TimeStamp: '2026:07:25 13:02:21.870',
      SubSecDateTimeOriginal: '2026:07:25 13:02:21.87',
      DateTimeOriginal: '2026:07:25 13:02:21.87',
    },
    {
      Make: 'Nintendo',
      Model: 'Nintendo 3DS',
      TimeStamp: '2011:01:01 03:20:41',
      DateTimeOriginal: '2011:01:01 03:20:41',
    },
  ])('ignores the local TimeStamp of a $Make camera', (tags) => {
    expect(resolve({ MIMEType: 'image/jpeg', ...tags }).timeZone).toBeNull();
  });
});
