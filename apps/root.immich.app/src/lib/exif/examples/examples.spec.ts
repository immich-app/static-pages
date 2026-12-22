import { Confidence } from '@immich/exif';
import { describe, expect, test } from 'vitest';
import { MemoryStorage } from '#test/memory-storage.js';
import { InputSchema } from '../adapters/input-store';
import type { EngineSummary } from '../engines/types';
import { Session } from '../session.svelte';

const ids = [
  'example-phone-photo',
  'example-phone-photo-gps-zone',
  'example-screenshot',
  'example-camera-photo',
  'example-phone-video',
  'example-clock-and-gps-disagree',
  'example-scanned-photo',
];

const loadExample = async (id: string) => {
  const sut = new Session({ storage: () => new MemoryStorage() });
  await sut.restore();
  const item = sut.getById(id);
  if (!item) {
    throw new Error(`Example ${id} not found`);
  }

  return item;
};

const localTime = (summary?: EngineSummary) => summary?.local.toFormat('HH:mm:ss');

describe('examples', () => {
  test('lists every example', async () => {
    const sut = new Session({ storage: () => new MemoryStorage() });

    await sut.restore();

    expect(sut.examples.map(({ input }) => input.id)).toEqual(ids);
  });

  test.each(ids)('%s is a valid input', async (id) => {
    const { input } = await loadExample(id);

    expect(InputSchema.safeParse(input).error).toBeUndefined();
  });

  test.each(ids)('%s resolves', async (id) => {
    const { run } = await loadExample(id);

    expect(run.error).toBeUndefined();
    expect(run.summary).toBeDefined();
  });

  test('phone photo takes its zone from the offset tag', async () => {
    const { run } = await loadExample('example-phone-photo');

    expect(run.summary?.timeZone).toBe('UTC+7');
    expect(run.summary?.timeZoneSource).toBe('zone.offset-tag');
  });

  test('phone photo without an offset takes its zone from GPS', async () => {
    const { run } = await loadExample('example-phone-photo-gps-zone');

    expect(run.summary?.timeZone).toBe('Asia/Kolkata');
    expect(run.summary?.timeZoneSource).toBe('zone.geolocation-time-zone');
  });

  test('screenshot takes its date from the file name', async () => {
    const { run } = await loadExample('example-screenshot');

    expect(run.summary?.dateSource).toBe('FileName');
    expect(localTime(run.summary)).toBe('23:12:19');
  });

  test('camera photo has no zone', async () => {
    const { run } = await loadExample('example-camera-photo');

    expect(run.summary?.timeZone).toBeNull();
    expect(run.summary?.confidence?.timeZone).toBe(Confidence.None);
  });

  test('phone video moves the stop time back to the start', async () => {
    const { run } = await loadExample('example-phone-video');

    expect(localTime(run.summary)).toBe('23:08:58');
    expect(run.events).toContainEqual(
      expect.objectContaining({ rule: 'date.android-video-start', outcome: 'selected' }),
    );
  });

  test('clock and GPS disagree between the engines', async () => {
    const { run } = await loadExample('example-clock-and-gps-disagree');

    expect(run.summary?.timeZone).toBe('UTC-5');
  });

  test('scanned photo has a low confidence date', async () => {
    const { run } = await loadExample('example-scanned-photo');

    expect(run.summary?.confidence?.date).toBe(Confidence.Low);
  });
});
