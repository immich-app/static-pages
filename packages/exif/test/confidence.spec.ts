import { describe, expect, it } from 'vitest';
import { resolveDateTime } from '../src/index.js';

const file = { createdAt: new Date('2026-11-28T00:00:00.000Z'), modifiedAt: new Date('2026-11-28T00:00:00.000Z') };

const resolve = ({
  tags,
  fileName,
  modifiedAt,
}: {
  tags: Record<string, unknown>;
  fileName?: string;
  modifiedAt?: string;
}) => {
  const result = resolveDateTime({
    tags,
    fileName,
    file: modifiedAt ? { ...file, modifiedAt: new Date(modifiedAt) } : file,
    lookupTimeZone: () => {
      return;
    },
  });
  return {
    date: [result.dateConfidence, ...result.dateConfidenceReasons],
    zone: [result.timeZoneConfidence, ...result.timeZoneConfidenceReasons],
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

describe('date confidence', () => {
  it.each([
    { name: 'capture tag', input: { tags: onePlusInGermany }, expected: ['high'] },
    {
      name: 'create tag',
      input: { tags: { MIMEType: 'image/jpeg', CreateDate: '2026:01:29 23:37:44Z' } },
      expected: ['medium', 'date-from-create-tag'],
    },
    {
      name: 'capture tag contradicted by another capture tag',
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
      expected: ['medium', 'date-contradicted'],
    },
    {
      name: 'file name',
      input: { tags: { MIMEType: 'image/png' }, fileName: 'Screenshot From 2026-11-27 17-46-58.png' },
      expected: ['medium', 'date-from-file-name'],
    },
    {
      name: 'file time',
      input: { tags: { MIMEType: 'image/png' }, fileName: 'image.png' },
      expected: ['low', 'date-from-file-time'],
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
      expected: ['low', 'date-from-create-tag', 're-encoded-date'],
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
      expected: ['low', 'sentinel-date'],
    },
  ])('rates a date from a $name', ({ input, expected }) => {
    expect(resolve(input).date).toEqual(expected);
  });
});

describe('time zone confidence', () => {
  it.each([
    {
      name: 'an offset tag',
      tags: {
        MIMEType: 'image/png',
        OffsetTimeOriginal: '-05:00',
        SubSecDateTimeOriginal: '2024:11:03 01:30:00.559-05:00',
        DateTimeOriginal: '2024:11:03 01:30:00.559-05:00',
      },
      expected: ['high'],
    },
    { name: 'a location confirmed by gps time', tags: onePlusInGermany, expected: ['high'] },
    {
      name: 'a location alone',
      tags: {
        MIMEType: 'image/jpeg',
        Make: 'DJI',
        Model: 'FC7503',
        DateTimeOriginal: '2024:09:24 08:01:04',
        GPSLatitude: 49.38,
        GPSLongitude: 22.45,
        GeolocationTimeZone: 'Europe/Warsaw',
      },
      expected: ['medium', 'zone-from-location'],
    },
    {
      name: 'a maker note zone',
      tags: {
        MIMEType: 'image/jpeg',
        Make: 'Canon',
        Model: 'Canon EOS 700D',
        TimeZone: '+12:00',
        DaylightSavings: 'Off',
        DateTimeOriginal: '2015:04:30 18:46:27.20',
      },
      expected: ['medium', 'zone-from-maker-note'],
    },
    {
      name: 'an offset tag the location disagrees with',
      tags: {
        MIMEType: 'image/jpeg',
        Make: 'NIKON CORPORATION',
        Model: 'NIKON Z 50',
        OffsetTimeOriginal: '+02:00',
        DateTimeOriginal: '2026:01:09 19:51:59.25+02:00',
        GPSLatitude: 51.03,
        GPSLongitude: 7.12,
        GeolocationTimeZone: 'Europe/Berlin',
      },
      expected: ['medium', 'zone-hint-differs'],
    },
    {
      name: 'a location gps time contradicts',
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
      expected: ['low', 'zone-from-location', 'zone-contradicted'],
    },
    {
      name: 'the video default',
      tags: {
        MIMEType: 'video/mp4',
        CreateDate: '2025:10:06 00:10:33',
        MediaCreateDate: '2025:10:06 00:10:33',
        AndroidVersion: 16,
        Duration: 5.6943,
      },
      expected: ['low', 'zone-video-default'],
    },
    {
      name: 'no zone evidence',
      tags: { MIMEType: 'image/jpeg', Make: 'Canon', DateTimeOriginal: '2026:07:25 13:02:21.87' },
      expected: ['none', 'no-zone'],
    },
  ])('rates $name', ({ tags, expected }) => {
    expect(resolve({ tags }).zone).toEqual(expected);
  });
});
