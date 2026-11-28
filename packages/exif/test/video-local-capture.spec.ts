import { describe, expect, it } from 'vitest';
import { resolveDateTime } from '../src/index.js';

const resolve = (tags: Record<string, unknown>) => {
  const { dateTimeOriginal, localDateTime, timeZone, timeZoneSource } = resolveDateTime({
    tags,
    file: { createdAt: new Date('2026-11-28T00:00:00.000Z'), modifiedAt: new Date('2026-11-28T00:00:00.000Z') },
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

const ricohTheta = {
  MIMEType: 'video/mp4',
  Make: 'RICOH',
  Model: 'RICOH THETA S',
  DateTimeOriginal: '2017:05:29 16:23:20',
  CreateDate: '2017:05:29 16:23:20',
  MediaCreateDate: '2017:05:29 21:23:37',
};

const nikonMov = {
  MIMEType: 'video/quicktime',
  Make: 'NIKON CORPORATION',
  Model: 'NIKON D3200',
  TimeZone: '+05:30',
  DaylightSavings: 'Yes',
  DateTimeOriginal: '2025:06:16 23:11:11',
  CreateDate: '2025:06:16 23:11:11',
  MediaCreateDate: '2025:06:16 17:41:11',
  CreationDate: '2025:06:16 23:11:11+05:30',
  GPSDateTime: '2025:06:16 23:11:11',
  GPSLatitude: 10.99,
  GPSLongitude: 77,
  GeolocationTimeZone: 'Asia/Kolkata',
};

describe('video capture time in local time', () => {
  it('reads a zone-less DateTimeOriginal as local time when the container date is a whole offset away', () => {
    expect(resolve(ricohTheta)).toEqual({
      dateTimeOriginal: '2017-05-29T21:23:20.000Z',
      localDateTime: '2017-05-29T16:23:20.000Z',
      timeZone: 'UTC-5',
      timeZoneSource: 'zone.video-capture-delta',
    });
  });

  it('keeps the camera zone tag for the local DateTimeOriginal', () => {
    expect(resolve({ ...ricohTheta, TimeZone: '-05:00' })).toEqual({
      dateTimeOriginal: '2017-05-29T21:23:20.000Z',
      localDateTime: '2017-05-29T16:23:20.000Z',
      timeZone: 'UTC-5',
      timeZoneSource: 'zone.offset-tag',
    });
  });

  it('resolves a Nikon video to the instant its container and CreationDate agree on', () => {
    expect(resolve(nikonMov)).toEqual({
      dateTimeOriginal: '2025-06-16T17:41:11.000Z',
      localDateTime: '2025-06-16T23:11:11.000Z',
      timeZone: 'Asia/Kolkata',
      timeZoneSource: 'zone.geolocation-time-zone',
    });
  });

  it('keeps DateTimeOriginal as UTC when it matches the container date', () => {
    const tags = {
      MIMEType: 'video/mp4',
      Make: 'Panasonic',
      Model: 'DMC-FZ1000',
      DateTimeOriginal: '2018:03:23 16:52:05.401',
      CreateDate: '2018:03:23 16:52:05.401',
      MediaCreateDate: '2018:03:23 16:52:05',
    };

    expect(resolve(tags)).toEqual({
      dateTimeOriginal: '2018-03-23T16:52:05.401Z',
      localDateTime: '2018-03-23T16:52:05.401Z',
      timeZone: 'UTC',
      timeZoneSource: 'zone.video-default-utc',
    });
  });
});
