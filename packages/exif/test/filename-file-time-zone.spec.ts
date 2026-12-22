import { describe, expect, it } from 'vitest';
import { resolveDateTime } from '../src/index.js';

const resolve = (fileName: string, modifiedAt: string, tags?: Record<string, unknown>) => {
  const { dateTimeOriginal, localDateTime, timeZone, timeZoneSource } = resolveDateTime({
    tags: { MIMEType: 'image/png', ...tags },
    fileName,
    file: { createdAt: new Date('2026-11-28T09:00:00.000Z'), modifiedAt: new Date(modifiedAt) },
    now: new Date('2026-11-28T10:00:00.000Z'),
    lookupTimeZone: () => {
      return;
    },
  });
  return {
    dateTimeOriginal: dateTimeOriginal.toISOString(),
    localDateTime: localDateTime.toISOString(),
    timeZone,
    timeZoneSource,
  };
};

describe('zone.filename-file-time-delta', () => {
  it('derives the offset from a screenshot name and its modified time', () => {
    expect(resolve('Screenshot_20261127_231219.png', '2026-11-27T17:42:19.096Z')).toEqual({
      dateTimeOriginal: '2026-11-27T17:42:19.000Z',
      localDateTime: '2026-11-27T23:12:19.000Z',
      timeZone: 'UTC+5:30',
      timeZoneSource: 'zone.filename-file-time-delta',
    });
  });

  it('derives an offset east of the date line', () => {
    expect(resolve('2026-11-28-064215_800x600_scrot.png', '2026-11-27T17:42:15.462Z').timeZone).toBe('UTC+13');
  });

  it('derives standard time in the repeated hour', () => {
    expect(resolve('Screenshot_20241103_013001.png', '2024-11-03T06:30:00.126Z')).toEqual({
      dateTimeOriginal: '2024-11-03T06:30:01.000Z',
      localDateTime: '2024-11-03T01:30:01.000Z',
      timeZone: 'UTC-5',
      timeZoneSource: 'zone.filename-file-time-delta',
    });
  });

  it('subtracts the duration of a recording named at its start', () => {
    const tags = { MIMEType: 'video/x-matroska', Duration: 15.566 };

    expect(resolve('2026-11-27 13-01-23.mkv', '2026-11-27T18:01:40.204Z', tags)).toEqual({
      dateTimeOriginal: '2026-11-27T18:01:23.000Z',
      localDateTime: '2026-11-27T13:01:23.000Z',
      timeZone: 'UTC-5',
      timeZoneSource: 'zone.filename-file-time-delta',
    });
  });

  it('accepts a modified time 5 seconds after the name', () => {
    expect(resolve('Screenshot_20261127_231219.png', '2026-11-27T17:42:24.000Z').timeZone).toBe('UTC+5:30');
  });

  it('rejects a modified time 6 seconds after the name', () => {
    expect(resolve('Screenshot_20261127_231219.png', '2026-11-27T17:42:25.000Z').timeZone).toBeNull();
  });

  it('ignores a file copied later the same day', () => {
    expect(resolve('Screenshot_20261127_231219.png', '2026-11-27T19:13:02.000Z')).toEqual({
      dateTimeOriginal: '2026-11-27T23:12:19.000Z',
      localDateTime: '2026-11-27T23:12:19.000Z',
      timeZone: null,
      timeZoneSource: null,
    });
  });

  it('ignores a modified time that holds the name wall clock as UTC', () => {
    expect(resolve('20160704_120113.jpg', '2016-07-04T12:01:14.000Z').timeZone).toBeNull();
  });

  it('ignores the creation time, which holds the previous result after a re-scan', () => {
    const { timeZone } = resolveDateTime({
      tags: {},
      fileName: 'Screenshot_20261127_231219.png',
      file: { createdAt: new Date('2026-11-27T23:12:19.000Z'), modifiedAt: new Date('2026-11-28T09:00:00.000Z') },
      lookupTimeZone: () => {
        return;
      },
    });

    expect(timeZone).toBeNull();
  });

  it('does not use the modified time for a date tag', () => {
    const tags = { MIMEType: 'image/jpeg', DateTimeOriginal: '2026:11:27 23:12:19' };

    expect(resolve('IMG_20261127_231219.jpg', '2026-11-27T17:42:19.000Z', tags).timeZone).toBeNull();
  });

  it('does not use a date-only name', () => {
    expect(resolve('IMG-20261127-WA0001.jpg', '2026-11-26T18:30:00.000Z').timeZone).toBeNull();
  });
});
