import { describe, expect, it } from 'vitest';
import { resolveDateTime } from '../src/index.js';

const resolve = (tags: Record<string, unknown>) => {
  const { dateTimeOriginal, localDateTime, timeZone } = resolveDateTime({
    tags,
    file: { createdAt: new Date('2026-11-28T00:00:00.000Z'), modifiedAt: new Date('2026-11-28T00:00:00.000Z') },
    lookupTimeZone: () => {
      return;
    },
  });
  return { dateTimeOriginal: dateTimeOriginal.toISOString(), localDateTime: localDateTime.toISOString(), timeZone };
};

const panasonicMjpeg = {
  MIMEType: 'video/quicktime',
  HandlerVendorID: 'Panasonic',
  CompressorID: 'jpeg',
  CompressorName: 'Photo - JPEG',
  CreateDate: '2010:07:04 15:20:11',
  MediaCreateDate: '2010:07:04 15:20:11',
};

describe('panasonic mjpeg video', () => {
  it('reads CreateDate as local time without a zone', () => {
    expect(resolve(panasonicMjpeg)).toEqual({
      dateTimeOriginal: '2010-07-04T15:20:11.000Z',
      localDateTime: '2010-07-04T15:20:11.000Z',
      timeZone: null,
    });
  });

  it('keeps CreateDate as UTC for a Panasonic h264 video', () => {
    expect(resolve({ ...panasonicMjpeg, CompressorID: 'avc1', CompressorName: undefined })).toEqual({
      dateTimeOriginal: '2010-07-04T15:20:11.000Z',
      localDateTime: '2010-07-04T15:20:11.000Z',
      timeZone: 'UTC',
    });
  });
});
