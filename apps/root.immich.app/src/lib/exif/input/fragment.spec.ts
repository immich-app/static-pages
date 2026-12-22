import { describe, expect, it } from 'vitest';
import { FileTimeSource, FragmentStatus, InputSource, TagFormat } from '#lib/exif/enums.js';
import { readFragment, toFragment } from './fragment';

const result = {
  dateTimeOriginal: '2025-06-01T16:30:00.000Z',
  localDateTime: '2025-06-01T12:30:00.000Z',
  timeZone: 'America/New_York',
  tag: 'DateTimeOriginal',
  precision: { time: 'second', zone: 'named' },
  trace: [
    {
      rule: 'zone.coordinates',
      source: 'media',
      subject: 'GPSLatitude,GPSLongitude',
      value: [40.712776, -74.005974],
      outcome: 'selected',
      reason: null,
      detail: null,
      result: 'America/New_York',
    },
  ],
  summary: {
    dateSource: 'DateTimeOriginal',
    timeZoneSource: 'zone.coordinates',
    timePrecision: 'second',
    zonePrecision: 'named',
    updatedAt: '2025-06-02T00:00:00.000Z',
  },
};

const payload = {
  version: 1,
  source: 'immich' as const,
  serverVersion: '4.0.0',
  fileName: 'été 東京 📷.jpg',
  fileType: 'image/jpeg',
  file: { createdAt: '2025-06-01T16:31:00.000Z', modifiedAt: '2025-06-01T16:32:00.000Z' },
  tags: { DateTimeOriginal: '2025:06:01 12:30:00', GPSLatitude: 40.712776, MIMEType: 'image/jpeg' },
  sidecarTags: null,
  result,
};

const encode = async (value: unknown) => {
  const stream = new Blob([JSON.stringify(value)]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  return btoa(Array.from(bytes, (byte) => String.fromCodePoint(byte)).join(''))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
};

describe(readFragment.name, () => {
  it('reads an Immich link', async () => {
    const fragment = `#input=${await encode(payload)}`;

    const read = await readFragment(fragment);

    expect(read).toEqual({
      status: FragmentStatus.Valid,
      input: {
        id: '0',
        source: InputSource.Immich,
        fileName: 'été 東京 📷.jpg',
        fileType: 'image/jpeg',
        tags: { DateTimeOriginal: '2025:06:01 12:30:00', GPSLatitude: 40.712776, MIMEType: 'image/jpeg' },
        sidecarTags: undefined,
        file: { createdAt: new Date('2025-06-01T16:31:00.000Z'), modifiedAt: new Date('2025-06-01T16:32:00.000Z') },
        detected: { format: TagFormat.Immich, duplicates: [], sidecarFileName: null, fileTimes: FileTimeSource.Immich },
        immich: { serverVersion: '4.0.0' },
      },
    });
  });

  it('opens a link without the stored result', async () => {
    const { result: _result, ...withoutResult } = payload;

    const read = await readFragment(`#input=${await encode(withoutResult)}`);

    expect(read).toMatchObject({ status: FragmentStatus.Valid, input: { immich: { serverVersion: '4.0.0' } } });
  });

  it('keeps sidecar tags', async () => {
    const read = await readFragment(`#input=${await encode({ ...payload, sidecarTags: { Rating: 5 } })}`);

    expect(read).toMatchObject({ input: { sidecarTags: { Rating: 5 }, detected: { sidecarFileName: 'sidecar' } } });
  });

  it('round trips its own links', async () => {
    const fragment = await toFragment(payload);

    const read = await readFragment(fragment);

    expect(read).toMatchObject({ status: FragmentStatus.Valid, input: { fileName: 'été 東京 📷.jpg' } });
  });

  it.each(['', '#', '#foo=bar'])('ignores a fragment without input: %s', async (fragment) => {
    const read = await readFragment(fragment);

    expect(read).toEqual({ status: FragmentStatus.None });
  });

  it('reports a newer version', async () => {
    const read = await readFragment(`#input=${await encode({ ...payload, version: 2 })}`);

    expect(read).toEqual({ status: FragmentStatus.UnsupportedVersion, version: 2 });
  });

  it.each([
    ['text that is not base64url', '#input=***'],
    ['bytes that are not deflate', `#input=${btoa('not deflate')}`],
  ])('rejects %s', async (_, fragment) => {
    const read = await readFragment(fragment);

    expect(read).toEqual({ status: FragmentStatus.Invalid, error: expect.any(String) });
  });

  it('rejects compressed text that is not json', async () => {
    const stream = new Blob(['{not json']).stream().pipeThrough(new CompressionStream('deflate-raw'));
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    const encoded = btoa(Array.from(bytes, (byte) => String.fromCodePoint(byte)).join('')).replaceAll('=', '');

    const read = await readFragment(`#input=${encoded}`);

    expect(read).toEqual({ status: FragmentStatus.Invalid, error: expect.any(String) });
  });

  it.each([
    ['a source other than immich', { ...payload, source: 'elsewhere' }],
    ['tags that are not an object', { ...payload, tags: ['DateTimeOriginal'] }],
    ['a file time that is not a date', { ...payload, file: { createdAt: 'yesterday', modifiedAt: 'today' } }],
  ])('rejects %s', async (_, value) => {
    const read = await readFragment(`#input=${await encode(value)}`);

    expect(read).toEqual({ status: FragmentStatus.Invalid, error: expect.any(String) });
  });

  it('rejects input that inflates beyond the limit', async () => {
    const read = await readFragment(
      `#input=${await encode({ ...payload, tags: { Big: 'x'.repeat(2 * 1024 * 1024) } })}`,
    );

    expect(read).toEqual({ status: FragmentStatus.Invalid, error: expect.any(String) });
  });
});
