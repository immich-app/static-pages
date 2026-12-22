import { describe, expect, it } from 'vitest';
import { resolveDateTime } from '../src/index.js';

const file = { createdAt: new Date('2026-11-28T00:00:00.000Z'), modifiedAt: new Date('2026-11-28T00:00:00.000Z') };

const resolveTrace = ({
  tags,
  sidecarTags,
  fileName,
  modifiedAt,
}: {
  tags: Record<string, unknown>;
  sidecarTags?: Record<string, unknown>;
  fileName?: string;
  modifiedAt?: string;
}) =>
  resolveDateTime({
    tags,
    sidecarTags,
    fileName,
    file: modifiedAt ? { ...file, modifiedAt: new Date(modifiedAt) } : file,
    lookupTimeZone: () => {
      return;
    },
  });

const resolve = (input: Parameters<typeof resolveTrace>[0]) => {
  const result = resolveTrace(input);
  return {
    date: [result.dateConfidence, result.dateConfidenceScore, ...result.dateConfidenceReasons],
    zone: [result.timeZoneConfidence, result.timeZoneConfidenceScore, ...result.timeZoneConfidenceReasons],
  };
};

const onePlusInGermany = {
  MIMEType: 'image/jpeg',
  Make: 'OnePlus',
  Model: 'KB2003',
  DateTimeOriginal: '2024:05:26 13:09:50.000130',
  CreateDate: '2024:05:26 13:09:50.000130',
  GPSDateTime: '2024:05:26 11:09:47Z',
  GPSLatitude: 50.37,
  GPSLongitude: 7.01,
  GeolocationTimeZone: 'Europe/Berlin',
};

const berlin = { GPSLatitude: 51.03, GPSLongitude: 7.12, GeolocationTimeZone: 'Europe/Berlin' };

const gpsTime = {
  MIMEType: 'image/jpeg',
  DateTimeOriginal: '2024:06:01 14:00:00',
  GPSDateTime: '2024:06:01 12:00:00Z',
};

const videoDefault = {
  MIMEType: 'video/mp4',
  CreateDate: '2025:10:06 00:10:33',
  MediaCreateDate: '2025:10:06 00:10:33',
  AndroidVersion: 16,
  Duration: 5.6943,
};

const pixelVideo = {
  tags: {
    MIMEType: 'video/mp4',
    CreateDate: '2023:10:26 21:06:42',
    MediaCreateDate: '2023:10:26 21:06:42',
    GPSLatitude: 34.05,
    GPSLongitude: -118.24,
    GeolocationTimeZone: 'America/Los_Angeles',
  },
  fileName: 'PXL_20231026_210642603.mp4',
};

describe('date confidence', () => {
  it.each([
    {
      name: 'capture tag alone',
      input: { tags: { MIMEType: 'image/jpeg', DateTimeOriginal: '2024:05:26 13:09:50' } },
      expected: ['high', 92],
    },
    { name: 'capture tag a create tag agrees with', input: { tags: onePlusInGermany }, expected: ['high', 97] },
    {
      name: 'create tag',
      input: { tags: { MIMEType: 'image/jpeg', CreateDate: '2026:01:29 23:37:44Z' } },
      expected: ['medium', 75, 'date-from-create-tag'],
    },
    {
      name: 'create tag another create tag agrees with',
      input: {
        tags: { MIMEType: 'image/jpeg', CreateDate: '2026:01:29 23:37:44', MediaCreateDate: '2026:01:29 23:37:44' },
      },
      expected: ['medium', 75, 'date-from-create-tag'],
    },
    {
      name: 'capture tag contradicted by a create tag',
      input: {
        tags: {
          MIMEType: 'image/jpeg',
          Make: 'Canon',
          Model: 'Canon EOS M50m2',
          OffsetTimeOriginal: '+01:00',
          SubSecDateTimeOriginal: '2024:12:29 12:12:15.031+01:00',
          SubSecCreateDate: '2024:12:29 12:11:33.031+02:00',
        },
      },
      expected: ['medium', 79, 'date-contradicted'],
    },
    {
      name: 'weak tag',
      input: { tags: { MIMEType: 'image/jpeg', DateTimeCreated: '2024:05:26 13:09:50' } },
      expected: ['low', 58, 'date-from-weak-tag'],
    },
    {
      name: 'file name',
      input: { tags: { MIMEType: 'image/png' }, fileName: 'Screenshot From 2026-11-27 17-46-58.png' },
      expected: ['medium', 75, 'date-from-file-name'],
    },
    {
      name: 'date-only file name',
      input: { tags: { MIMEType: 'image/jpeg' }, fileName: 'IMG-20240526-WA0001.jpg' },
      expected: ['medium', 64, 'date-from-file-name', 'date-only'],
    },
    {
      name: 'file time',
      input: { tags: { MIMEType: 'image/png' }, fileName: 'image.png' },
      expected: ['low', 40, 'date-from-file-time'],
    },
    {
      name: 'mux date of a re-encoder',
      input: {
        tags: {
          MIMEType: 'video/mp4',
          CreateDate: '2026:11:27 17:46:58',
          MediaCreateDate: '2026:11:27 17:46:58',
          Encoder: 'HandBrake 1.9.2 2025022400',
        },
        modifiedAt: '2026-11-27T17:46:59.506Z',
      },
      expected: ['low', 30, 'date-from-create-tag', 're-encoded-date'],
    },
    {
      name: 'camera reset date',
      input: {
        tags: {
          MIMEType: 'image/jpeg',
          Make: 'RICOH',
          Model: 'RICOH THETA S',
          DateTimeOriginal: '2015:01:01 00:00:08',
          CreateDate: '2015:01:01 00:00:08',
        },
      },
      expected: ['low', 39, 'sentinel-date'],
    },
  ])('rates a date from a $name', ({ input, expected }) => {
    expect(resolve(input).date).toEqual(expected);
  });
});

describe('time zone confidence', () => {
  it.each([
    {
      name: 'an offset tag alone',
      input: {
        tags: { MIMEType: 'image/jpeg', OffsetTimeOriginal: '+02:00', DateTimeOriginal: '2024:06:01 14:00:00' },
      },
      expected: ['high', 91],
    },
    {
      name: 'two explicit offsets',
      input: {
        tags: {
          MIMEType: 'image/png',
          OffsetTimeOriginal: '-05:00',
          SubSecDateTimeOriginal: '2024:11:03 01:30:00.559-05:00',
          DateTimeOriginal: '2024:11:03 01:30:00.559-05:00',
        },
      },
      expected: ['high', 91],
    },
    { name: 'a location confirmed by gps time', input: { tags: onePlusInGermany }, expected: ['high', 97] },
    {
      name: 'a location alone',
      input: {
        tags: {
          MIMEType: 'image/jpeg',
          Make: 'DJI',
          Model: 'FC7503',
          DateTimeOriginal: '2024:09:24 08:01:04',
          GPSLatitude: 49.38,
          GPSLongitude: 22.45,
          GeolocationTimeZone: 'Europe/Warsaw',
        },
      },
      expected: ['medium', 78, 'zone-from-location'],
    },
    {
      name: 'a maker note zone',
      input: {
        tags: {
          MIMEType: 'image/jpeg',
          Make: 'Canon',
          Model: 'Canon EOS 700D',
          TimeZone: '+12:00',
          DaylightSavings: 'Off',
          DateTimeOriginal: '2015:04:30 18:46:27.20',
        },
      },
      expected: ['medium', 86, 'zone-from-maker-note'],
    },
    { name: 'gps time alone', input: { tags: gpsTime }, expected: ['medium', 89, 'zone-from-utc-clock'] },
    {
      name: 'an offset tag gps time agrees with',
      input: { tags: { ...gpsTime, OffsetTimeOriginal: '+02:00' } },
      expected: ['high', 99],
    },
    {
      name: 'an offset tag, gps time and location agreeing',
      input: { tags: { ...gpsTime, OffsetTimeOriginal: '+02:00', ...berlin } },
      expected: ['high', 100],
    },
    {
      name: 'an offset tag the location disagrees with',
      input: {
        tags: {
          MIMEType: 'image/jpeg',
          Make: 'NIKON CORPORATION',
          Model: 'NIKON Z 50',
          OffsetTimeOriginal: '+02:00',
          DateTimeOriginal: '2026:01:09 19:51:59.25+02:00',
          ...berlin,
        },
      },
      expected: ['medium', 74, 'zone-contradicted'],
    },
    {
      name: 'an offset tag gps time disagrees with',
      input: { tags: { ...gpsTime, OffsetTimeOriginal: '+02:00', GPSDateTime: '2024:06:01 13:00:00Z' } },
      expected: ['low', 56, 'zone-contradicted'],
    },
    {
      name: 'an offset tag the location disagrees with but gps time confirms',
      input: {
        tags: {
          MIMEType: 'image/jpeg',
          OffsetTimeOriginal: '+02:00',
          DateTimeOriginal: '2026:01:09 19:51:59',
          GPSDateTime: '2026:01:09 17:51:59Z',
          ...berlin,
        },
      },
      expected: ['high', 96],
    },
    {
      name: 'a location gps time contradicts',
      input: {
        tags: {
          MIMEType: 'image/jpeg',
          Make: 'SAMSUNG',
          Model: 'GT-I9300',
          DateTimeOriginal: '2013:08:06 17:18:27',
          GPSDateTime: '2013:08:06 17:16:43Z',
          GPSLatitude: 53.61,
          GPSLongitude: -3.06,
          GeolocationTimeZone: 'Europe/London',
        },
      },
      expected: ['low', 30, 'zone-from-location', 'zone-contradicted'],
    },
    {
      name: 'a maker note zone the location disagrees with',
      input: {
        tags: {
          MIMEType: 'image/jpeg',
          Make: 'Canon',
          TimeZone: '+12:00',
          DateTimeOriginal: '2015:04:30 18:46:27.20',
          ...berlin,
        },
      },
      expected: ['medium', 63, 'zone-from-maker-note', 'zone-contradicted'],
    },
    {
      name: 'a maker note zone the location agrees with',
      input: {
        tags: {
          MIMEType: 'image/jpeg',
          Make: 'Canon',
          TimeZone: '+02:00',
          DateTimeOriginal: '2024:06:01 14:00:00',
          ...berlin,
        },
      },
      expected: ['high', 96],
    },
    { name: 'the video default', input: { tags: videoDefault }, expected: ['low', 50, 'zone-video-default'] },
    {
      name: 'the video default gps time agrees with',
      input: { tags: { ...videoDefault, GPSDateTime: '2025:10:06 00:10:33Z' } },
      expected: ['low', 50, 'zone-video-default'],
    },
    {
      name: 'a utc suffix',
      input: { tags: { MIMEType: 'image/jpeg', CreateDate: '2026:01:29 23:37:44Z' } },
      expected: ['medium', 70, 'zone-from-utc-suffix'],
    },
    {
      name: 'a zone set in immich that an offset tag disagrees with',
      input: {
        tags: { MIMEType: 'image/jpeg', OffsetTimeOriginal: '-05:00', DateTimeOriginal: '2024:06:01 14:00:00' },
        sidecarTags: { TimeZone: 'Europe/Berlin' },
      },
      expected: ['high', 100],
    },
    { name: 'a location on a pixel video', input: pixelVideo, expected: ['medium', 78, 'zone-from-location'] },
    {
      name: 'no zone evidence',
      input: { tags: { MIMEType: 'image/jpeg', Make: 'Canon', DateTimeOriginal: '2026:07:25 13:02:21.87' } },
      expected: ['none', 0, 'no-zone'],
    },
  ])('rates $name', ({ input, expected }) => {
    expect(resolve(input).zone).toEqual(expected);
  });
});

describe('time zone trace', () => {
  const offsetAndGpsTime = { tags: { ...gpsTime, OffsetTimeOriginal: '+02:00' } };

  it('reports a lower-priority zone finding', () => {
    const result = resolveTrace(offsetAndGpsTime);

    expect(result.timeZone).toBe('UTC+2');
    expect(result.trace).toContainEqual({
      rule: 'zone.utc-timestamp-delta-gated',
      source: 'media',
      subject: 'DateTimeOriginal - GPSDateTime',
      outcome: 'not-applicable',
      reason: 'lower-priority',
      detail: { tag: 'OffsetTimeOriginal' },
      result: 'UTC+2',
    });
  });

  it('reports the score and the agreeing kinds', () => {
    expect(resolveTrace(offsetAndGpsTime).trace).toContainEqual({
      rule: 'confidence.time-zone',
      subject: 'zone',
      value: 'zone.offset-tag',
      outcome: 'selected',
      result: 'high',
      detail: { score: 99, agree: 'utc-clock' },
    });
  });

  it('ignores a zero clock delta on a utc clock video', () => {
    expect(resolveTrace(pixelVideo).trace).toContainEqual(
      expect.objectContaining({
        rule: 'zone.filename-utc-delta',
        outcome: 'not-applicable',
        reason: 'capture-time-is-utc',
      }),
    );
  });
});
