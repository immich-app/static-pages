import { describe, expect, it } from 'vitest';
import { resolveDateTime, type CoordinateTimeZoneLookup } from '../src/index.js';

const resolve = (
  tags: Record<string, unknown>,
  lookupTimeZone: CoordinateTimeZoneLookup = () => {
    return;
  },
  sidecarTags?: Record<string, unknown>,
) => {
  const { dateTimeOriginal, localDateTime, timeZone, timeZoneSource } = resolveDateTime({
    tags,
    sidecarTags,
    file: { createdAt: new Date('2026-11-28T00:00:00.000Z'), modifiedAt: new Date('2026-11-28T00:00:00.000Z') },
    lookupTimeZone,
  });
  return {
    dateTimeOriginal: dateTimeOriginal.toISOString(),
    localDateTime: localDateTime.toISOString(),
    timeZone,
    timeZoneSource,
  };
};

const newYorkPhoneInTokyo = {
  MIMEType: 'image/jpeg',
  Make: 'Google',
  Model: 'sdk_gphone64_x86_64',
  SubSecDateTimeOriginal: '2026:11:27 12:41:13.594',
  DateTimeOriginal: '2026:11:27 12:41:13.594',
  GPSDateTime: '2026:11:27 17:41:12Z',
  GPSDateStamp: '2026:11:27',
  GPSTimeStamp: '17:41:12',
  GPSLatitude: 35.6585777777778,
  GPSLongitude: 139.745430555556,
  GeolocationTimeZone: 'Asia/Tokyo',
};

const phoenix = {
  MIMEType: 'image/jpeg',
  DateTimeOriginal: '2024:06:01 10:00:00',
  GPSLatitude: 33.45,
  GPSLongitude: -112.07,
  GeolocationTimeZone: 'America/Denver',
};

describe('zone.utc-delta-over-location', () => {
  it('uses the camera clock offset when the location zone disagrees with GPS time', () => {
    expect(resolve(newYorkPhoneInTokyo)).toEqual({
      dateTimeOriginal: '2026-11-27T17:41:13.594Z',
      localDateTime: '2026-11-27T12:41:13.594Z',
      timeZone: 'UTC-5',
      timeZoneSource: 'zone.utc-delta-over-location',
    });
  });

  it('checks a sidecar location zone against the media GPS time', () => {
    const sidecarTags = { GPSLatitude: 35.66, GPSLongitude: 139.75, GeolocationTimeZone: 'Asia/Tokyo' };

    expect(resolve(newYorkPhoneInTokyo, undefined, sidecarTags)).toEqual({
      dateTimeOriginal: '2026-11-27T17:41:13.594Z',
      localDateTime: '2026-11-27T12:41:13.594Z',
      timeZone: 'UTC-5',
      timeZoneSource: 'zone.utc-delta-over-location',
    });
  });

  it('keeps the named location zone when it agrees with GPS time', () => {
    const tags = {
      ...newYorkPhoneInTokyo,
      SubSecDateTimeOriginal: '2026:11:27 23:08:37.721',
      DateTimeOriginal: '2026:11:27 23:08:37.721',
      GPSDateTime: '2026:11:27 17:38:37Z',
      GeolocationTimeZone: 'Asia/Kolkata',
    };

    expect(resolve(tags).timeZone).toBe('Asia/Kolkata');
  });

  it('picks the coordinate zone that agrees with GPS time near a border', () => {
    const tags = { ...phoenix, GPSDateTime: '2024:06:01 17:00:05Z' };

    expect(resolve(tags, () => 'America/Phoenix')).toEqual({
      dateTimeOriginal: '2024-06-01T17:00:00.000Z',
      localDateTime: '2024-06-01T10:00:00.000Z',
      timeZone: 'America/Phoenix',
      timeZoneSource: 'zone.utc-delta-over-location',
    });
  });

  it('accepts GPS time 30 seconds from a quarter hour', () => {
    expect(resolve({ ...phoenix, GPSDateTime: '2024:06:01 17:00:30Z' }).timeZone).toBe('UTC-7');
  });

  it('keeps the location zone for GPS time 31 seconds from a quarter hour', () => {
    expect(resolve({ ...phoenix, GPSDateTime: '2024:06:01 17:00:31Z' }).timeZone).toBe('America/Denver');
  });

  it('keeps the location zone when the GPS time holds the local clock', () => {
    const tags = {
      MIMEType: 'image/jpeg',
      Make: 'Sony',
      Model: 'ST26a',
      DateTimeOriginal: '2013:07:23 01:42:27',
      GPSDateTime: '2013:07:23 01:42:05Z',
      GPSLatitude: -25.39,
      GPSLongitude: -51.46,
      GeolocationTimeZone: 'America/Sao_Paulo',
    };

    expect(resolve(tags).timeZone).toBe('America/Sao_Paulo');
  });

  it('keeps the location zone of a video', () => {
    const tags = {
      MIMEType: 'video/mp4',
      CreateDate: '2024:06:01 17:00:00',
      GPSDateTime: '2024:06:01 17:00:00Z',
      GPSLatitude: 33.45,
      GPSLongitude: -112.07,
      GeolocationTimeZone: 'America/Denver',
    };

    expect(resolve(tags).timeZone).toBe('America/Denver');
  });
});
