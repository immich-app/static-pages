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

const cameraVideo = {
  MIMEType: 'video/mp4',
  MajorBrand: 'MP4 v2 [ISO 14496-14]',
  CreateDate: '2026:11:27 17:39:03',
  MediaCreateDate: '2026:11:27 17:39:03',
  Duration: 4.1,
  AndroidVersion: 16,
  VideoFrameRate: 9.003,
  GPSLatitude: 22.5448,
  GPSLongitude: 88.3425,
  GeolocationTimeZone: 'Asia/Kolkata',
};

describe('date.android-video-start', () => {
  it('moves an Android camera video back to the start of the recording', () => {
    expect(resolve(cameraVideo)).toEqual({
      dateTimeOriginal: '2026-11-27T17:38:58.900Z',
      localDateTime: '2026-11-27T23:08:58.900Z',
      timeZone: 'Asia/Kolkata',
    });
  });

  it('moves an Android screen recording back to the start', () => {
    const tags = { MIMEType: 'video/mp4', CreateDate: '2026:11:27 17:52:20', Duration: 74.6761, AndroidVersion: 16 };

    expect(resolve(tags).dateTimeOriginal).toBe('2026-11-27T17:51:05.324Z');
  });

  it('recognises a Google Camera video by its Android capture rate', () => {
    const tags = { MIMEType: 'video/mp4', CreateDate: '2024:08:12 23:19:20', Duration: 15.5, AndroidCaptureFPS: 30 };

    expect(resolve(tags).dateTimeOriginal).toBe('2024-08-12T23:19:04.500Z');
  });

  it('keeps the end time of a slow motion video', () => {
    const tags = { ...cameraVideo, AndroidCaptureFPS: 240, VideoFrameRate: 30 };

    expect(resolve(tags).dateTimeOriginal).toBe('2026-11-27T17:39:03.000Z');
  });

  it('keeps a video without an Android marker', () => {
    const tags = { MIMEType: 'video/mp4', HandlerVendorID: 'Apple', CreateDate: '2024:08:12 23:19:20', Duration: 15.5 };

    expect(resolve(tags).dateTimeOriginal).toBe('2024-08-12T23:19:20.000Z');
  });

  it('keeps an iPhone video', () => {
    const tags = {
      MIMEType: 'video/quicktime',
      Make: 'Apple',
      CreationDate: '2024:08:12 19:19:05-04:00',
      CreateDate: '2024:08:12 23:19:20',
      Duration: 15.5,
    };

    expect(resolve(tags)).toEqual({
      dateTimeOriginal: '2024-08-12T23:19:05.000Z',
      localDateTime: '2024-08-12T19:19:05.000Z',
      timeZone: 'UTC-4',
    });
  });
});
