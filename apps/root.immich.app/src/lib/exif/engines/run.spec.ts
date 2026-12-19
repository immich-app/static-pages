import { Confidence, TraceReason } from '@immich/exif';
import { describe, expect, it } from 'vitest';
import { FileTimeSource, InputSource, LookupStatus, TagFormat } from '#lib/exif/enums.js';
import type { EngineInput } from '../input/types';
import { runEngine } from './run';

const newInput = (overrides: Partial<EngineInput> = {}): EngineInput => ({
  id: '0',
  source: InputSource.Paste,
  fileName: 'IMG_0001.jpg',
  fileType: 'image/jpeg',
  tags: { MIMEType: 'image/jpeg', DateTimeOriginal: '2024:06:01 14:30:00', OffsetTimeOriginal: '+02:00' },
  file: { createdAt: new Date('2024-06-01T12:31:00Z'), modifiedAt: new Date('2024-06-01T12:31:00Z') },
  detected: { format: TagFormat.Ungrouped, duplicates: [], sidecarFileName: null, fileTimes: FileTimeSource.Tags },
  ...overrides,
});

const gpsTags = {
  MIMEType: 'image/jpeg',
  DateTimeOriginal: '2024:06:01 14:30:00',
  GPSLatitude: 35.66,
  GPSLongitude: 139.75,
};

const toTokyo = () => 'Asia/Tokyo';

describe(runEngine.name, () => {
  it('resolves the date and the time zone', () => {
    const { run, lookup } = runEngine(newInput(), { lookupTimeZone: toTokyo, lookupAvailable: true });

    expect([
      run.summary?.instant.toISO(),
      run.summary?.local.toFormat('yyyy-MM-dd HH:mm:ss'),
      run.summary?.timeZone,
      run.summary?.dateSource,
      run.summary?.timeZoneSource,
    ]).toEqual(['2024-06-01T12:30:00.000Z', '2024-06-01 14:30:00', 'UTC+2', 'DateTimeOriginal', 'zone.offset-tag']);
    expect(lookup).toEqual({ status: LookupStatus.Ok });
  });

  it('rates the date and the zone', () => {
    const { run } = runEngine(newInput({ tags: gpsTags }), { lookupTimeZone: toTokyo, lookupAvailable: true });

    expect(run.summary?.confidence).toEqual({
      date: Confidence.High,
      dateScore: 92,
      dateReasons: [],
      timeZone: Confidence.Medium,
      timeZoneScore: 78,
      timeZoneReasons: [TraceReason.ZoneFromLocation],
    });
  });

  it('says when the time zone lookup could not load', () => {
    const { run, lookup } = runEngine(newInput({ tags: gpsTags }), {
      lookupTimeZone: () => undefined,
      lookupAvailable: false,
    });

    expect(lookup).toEqual({ status: LookupStatus.Unavailable });
    expect(run.summary?.timeZone).toBeNull();
  });

  it('shows an engine error instead of a result', () => {
    const tags = Object.defineProperty({}, 'DateTimeOriginal', {
      enumerable: true,
      get: () => {
        throw new Error('Unreadable tag');
      },
    });

    const { run } = runEngine(newInput({ tags }), { lookupTimeZone: toTokyo, lookupAvailable: true });

    expect(run.error).toBe('Unreadable tag');
    expect(run.summary).toBeUndefined();
  });
});
