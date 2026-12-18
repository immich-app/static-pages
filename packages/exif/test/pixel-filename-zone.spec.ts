import { describe, expect, it } from 'vitest';
import { resolveDateTime } from '../src/index.js';

const resolve = (tags: Record<string, unknown>, fileName = 'PXL_20231026_210642603.jpg') => {
  const { dateTimeOriginal, localDateTime, timeZone } = resolveDateTime({
    tags,
    fileName,
    file: { createdAt: new Date('2026-03-01T00:00:00.000Z'), modifiedAt: new Date('2026-02-01T00:00:00.000Z') },
    now: new Date('2026-11-26T00:00:00.000Z'),
    lookupTimeZone: () => {
      return;
    },
  });
  return { dateTimeOriginal: dateTimeOriginal.toISOString(), localDateTime: localDateTime.toISOString(), timeZone };
};

describe('zone.filename-utc-delta', () => {
  it('derives the offset from a Pixel name', () => {
    expect(resolve({ Make: 'Google', Model: 'Pixel 7', DateTimeOriginal: '2023:10:26 14:06:42' })).toEqual({
      dateTimeOriginal: '2023-10-26T21:06:42.000Z',
      localDateTime: '2023-10-26T14:06:42.000Z',
      timeZone: 'UTC-7',
    });
  });

  it('accepts a capture time 59 seconds from a quarter hour', () => {
    expect(resolve({ Make: 'Google', DateTimeOriginal: '2023:10:26 14:07:41' })).toEqual({
      dateTimeOriginal: '2023-10-26T21:07:41.000Z',
      localDateTime: '2023-10-26T14:07:41.000Z',
      timeZone: 'UTC-7',
    });
  });

  it('rejects a capture time 61 seconds from a quarter hour', () => {
    expect(resolve({ Make: 'Google', DateTimeOriginal: '2023:10:26 14:07:43' }).timeZone).toBeNull();
  });

  it('ignores a Pixel name from a camera app port on another phone', () => {
    const tags = { Make: 'google', Model: 'M2012K11AG', DateTimeOriginal: '2024:03:30 18:41:27' };

    expect(resolve(tags, 'PXL_20240330_184127690.dng').timeZone).toBeNull();
  });

  it('prefers zone evidence from the file', () => {
    const tags = { Make: 'Google', DateTimeOriginal: '2023:10:26 14:06:42', OffsetTimeOriginal: '-04:00' };

    expect(resolve(tags).timeZone).toBe('UTC-4');
  });
});
