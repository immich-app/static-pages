import { describe, expect, it } from 'vitest';
import { resolveDateTime } from '../src/index.js';

const resolve = (tags: Record<string, unknown>, fileName?: string) => {
  const { dateTimeOriginal, localDateTime, timeZone, tag, trace } = resolveDateTime({
    tags,
    fileName,
    file: { createdAt: new Date('2026-11-28T00:00:00.000Z'), modifiedAt: new Date('2026-11-28T00:00:00.000Z') },
    lookupTimeZone: () => {
      return;
    },
  });
  return {
    dateTimeOriginal: dateTimeOriginal.toISOString(),
    localDateTime: localDateTime.toISOString(),
    timeZone,
    tag,
    trace,
  };
};

describe('extra date evidence', () => {
  it('dates a GNOME screenshot from its PNG creation time and zone', () => {
    const tags = { MIMEType: 'image/png', CreationTime: 'Tue 02 Jan 2024 03:04:05 PM EST' };

    expect(resolve(tags, 'Screenshot from 2024-01-02 15-04-05.png')).toMatchObject({
      dateTimeOriginal: '2024-01-02T20:04:05.000Z',
      localDateTime: '2024-01-02T15:04:05.000Z',
      timeZone: 'UTC-5',
      tag: 'CreationTime',
    });
  });

  it('dates a PNG from a zone-less creation time', () => {
    const tags = { MIMEType: 'image/png', Software: 'Wolfram Mathematica 5.1', CreationTime: '2007:02:13 06:34:38' };

    expect(resolve(tags, 'density_plot.png')).toMatchObject({
      dateTimeOriginal: '2007-02-13T06:34:38.000Z',
      tag: 'CreationTime',
    });
  });

  it('ranks the PNG creation time below a capture tag', () => {
    const tags = {
      MIMEType: 'image/png',
      DateTimeOriginal: '2024:01:02 15:04:05',
      CreationTime: '2024:03:04 05:06:07',
    };

    expect(resolve(tags).tag).toBe('DateTimeOriginal');
  });

  it('rejects the Android bug date', () => {
    const tags = {
      MIMEType: 'image/jpeg',
      Make: 'ZTE',
      CreateDate: '2002:12:08 12:00:00',
      GPSDateTime: '2014:04:27 19:22:06Z',
    };
    const result = resolve(tags);

    expect(result.tag).toBe('GPSDateTime');
    expect(result.trace).toContainEqual(
      expect.objectContaining({ subject: 'CreateDate', outcome: 'rejected', reason: 'android-bug-date' }),
    );
  });
});
