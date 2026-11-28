import { describe, expect, it } from 'vitest';
import { resolveDateTime } from '../src/index.js';

const resolve = (tags: Record<string, unknown>) =>
  resolveDateTime({
    tags,
    file: { createdAt: new Date('2026-11-28T00:00:00.000Z'), modifiedAt: new Date('2026-11-28T00:00:00.000Z') },
    lookupTimeZone: () => {
      return;
    },
  });

describe('zone.datestamp-offset', () => {
  it('does not read a bare number in a date tag as an hour offset', () => {
    const result = resolve({ MIMEType: 'image/jpeg', Make: 'NIKON', CreateDate: 6, DateTimeOriginal: 6 });

    expect({ timeZone: result.timeZone, dateTimeOriginal: result.dateTimeOriginal.toISOString() }).toEqual({
      timeZone: null,
      dateTimeOriginal: '2026-11-28T00:00:00.000Z',
    });
  });

  it('reads the offset inside a date value', () => {
    expect(resolve({ MIMEType: 'video/quicktime', CreationDate: '2025:06:16 23:11:11+05:30' }).timeZone).toBe(
      'UTC+5:30',
    );
  });
});
