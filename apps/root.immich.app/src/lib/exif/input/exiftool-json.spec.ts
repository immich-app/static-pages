import { describe, expect, it } from 'vitest';
import { FileTimeSource, InputSource, TagFormat } from '#lib/exif/enums.js';
import { readExifToolJson } from './exiftool-json';

const now = new Date('2026-11-27T12:00:00.000Z');
const read = (value: unknown) => readExifToolJson(JSON.stringify(value), { source: InputSource.Paste, now });

const ungrouped = {
  SourceFile: '/photos/IMG_0001.jpg',
  FileName: 'IMG_0001.jpg',
  FileModifyDate: '2024:06:01 14:31:00+02:00',
  MIMEType: 'image/jpeg',
  Make: 'Apple',
  DateTimeOriginal: '2024:06:01 14:30:00',
  OffsetTimeOriginal: '+02:00',
};

const expectedTags = {
  SourceFile: '/photos/IMG_0001.jpg',
  FileName: 'IMG_0001.jpg',
  FileModifyDate: '2024:06:01 14:31:00+02:00',
  MIMEType: 'image/jpeg',
  Make: 'Apple',
  DateTimeOriginal: '2024:06:01 14:30:00',
  OffsetTimeOriginal: '+02:00',
};

describe(readExifToolJson.name, () => {
  it('reads plain ungrouped output', () => {
    const result = read([ungrouped]);

    expect(result).toMatchObject({
      inputs: [
        {
          fileName: 'IMG_0001.jpg',
          fileType: 'image/jpeg',
          tags: expectedTags,
          sidecarTags: undefined,
          detected: { format: TagFormat.Ungrouped, duplicates: [], sidecarFileName: null },
        },
      ],
    });
  });

  it('accepts a single object instead of an array', () => {
    const result = read(ungrouped);

    expect(result).toMatchObject({ inputs: [{ fileName: 'IMG_0001.jpg', tags: expectedTags }] });
  });

  it('removes -G group prefixes', () => {
    const result = read({
      SourceFile: '/photos/IMG_0001.jpg',
      'System:FileName': 'IMG_0001.jpg',
      'System:FileModifyDate': '2024:06:01 14:31:00+02:00',
      'File:MIMEType': 'image/jpeg',
      'EXIF:Make': 'Apple',
      'EXIF:DateTimeOriginal': '2024:06:01 14:30:00',
      'EXIF:OffsetTimeOriginal': '+02:00',
    });

    expect(result).toMatchObject({ inputs: [{ tags: expectedTags, detected: { format: TagFormat.Grouped } }] });
  });

  it('removes -G0:1 group prefixes', () => {
    const result = read({
      SourceFile: '/photos/IMG_0001.jpg',
      'File:System:FileName': 'IMG_0001.jpg',
      'File:System:FileModifyDate': '2024:06:01 14:31:00+02:00',
      'File:File:MIMEType': 'image/jpeg',
      'EXIF:IFD0:Make': 'Apple',
      'EXIF:ExifIFD:DateTimeOriginal': '2024:06:01 14:30:00',
      'EXIF:ExifIFD:OffsetTimeOriginal': '+02:00',
    });

    expect(result).toMatchObject({
      inputs: [{ tags: expectedTags, detected: { format: TagFormat.GroupedFamilies } }],
    });
  });

  it('flattens -g nested groups', () => {
    const result = read({
      SourceFile: '/photos/IMG_0001.jpg',
      File: { FileName: 'IMG_0001.jpg', FileModifyDate: '2024:06:01 14:31:00+02:00', MIMEType: 'image/jpeg' },
      EXIF: { Make: 'Apple', DateTimeOriginal: '2024:06:01 14:30:00', OffsetTimeOriginal: '+02:00' },
    });

    expect(result).toMatchObject({ inputs: [{ tags: expectedTags, detected: { format: TagFormat.Nested } }] });
  });

  it('keeps structured values in ungrouped output', () => {
    const regionInfo = { AppliedToDimensions: { W: 4032, H: 3024, Unit: 'pixel' }, RegionList: [] };

    const result = read({ ...ungrouped, RegionInfo: regionInfo });

    expect(result).toMatchObject({
      inputs: [{ tags: { RegionInfo: regionInfo }, detected: { format: TagFormat.Ungrouped } }],
    });
  });

  it('keeps the first of duplicate grouped tags and lists them', () => {
    const result = read({
      SourceFile: 'a.jpg',
      'EXIF:CreateDate': '2024:06:01 14:30:00',
      'XMP:CreateDate': '2024:06:01 12:30:00Z',
    });

    expect(result).toMatchObject({
      inputs: [{ tags: { CreateDate: '2024:06:01 14:30:00' }, detected: { duplicates: ['CreateDate'] } }],
    });
  });

  it('reads several files from an array', () => {
    const result = read([ungrouped, { SourceFile: '/photos/clip.mp4', MIMEType: 'video/mp4' }]);

    expect(result).toMatchObject({
      inputs: [
        { fileName: 'IMG_0001.jpg', fileType: 'image/jpeg' },
        { fileName: 'clip.mp4', fileType: 'video/mp4' },
      ],
    });
  });

  it.each([
    ['IMG_0001.jpg.xmp', 'IMG_0001.jpg'],
    ['IMG_0001.xmp', 'IMG_0001.jpg'],
  ])('pairs the sidecar %s with %s', (sidecar) => {
    const result = read([
      ungrouped,
      { SourceFile: `/photos/${sidecar}`, DateTimeOriginal: '2024:06:02 10:00:00', OffsetTimeOriginal: '+09:00' },
    ]);

    expect(result).toMatchObject({
      inputs: [
        {
          fileName: 'IMG_0001.jpg',
          sidecarTags: {
            SourceFile: `/photos/${sidecar}`,
            DateTimeOriginal: '2024:06:02 10:00:00',
            OffsetTimeOriginal: '+09:00',
          },
          detected: { sidecarFileName: sidecar },
        },
      ],
    });
  });

  it('reads a sidecar without its media file as its own input', () => {
    const result = read([{ SourceFile: String.raw`C:\photos\IMG_0002.xmp`, DateTimeOriginal: '2024:06:02 10:00:00' }]);

    expect(result).toMatchObject({
      inputs: [{ fileName: 'IMG_0002.xmp', sidecarTags: undefined, detected: { sidecarFileName: null } }],
    });
  });

  it('takes the file times from FileCreateDate and FileModifyDate', () => {
    const result = read([{ ...ungrouped, FileCreateDate: '2024:06:01 14:30:30+02:00' }]);

    expect(result).toMatchObject({
      inputs: [
        {
          file: { createdAt: new Date('2024-06-01T12:30:30.000Z'), modifiedAt: new Date('2024-06-01T12:31:00.000Z') },
          detected: { fileTimes: FileTimeSource.Tags },
        },
      ],
    });
  });

  it('uses the modified time as the created time when FileCreateDate is missing', () => {
    const result = read([{ ...ungrouped, FileModifyDate: '2024:06:01 12:31:00Z' }]);

    expect(result).toMatchObject({
      inputs: [
        {
          file: { createdAt: new Date('2024-06-01T12:31:00.000Z'), modifiedAt: new Date('2024-06-01T12:31:00.000Z') },
        },
      ],
    });
  });

  it('assumes the current time when there are no file times', () => {
    const result = read([{ SourceFile: 'a.jpg', MIMEType: 'image/jpeg' }]);

    expect(result).toMatchObject({
      inputs: [{ file: { createdAt: now, modifiedAt: now }, detected: { fileTimes: FileTimeSource.Assumed } }],
    });
  });

  it.each([
    ['text that is not json', 'not json'],
    ['a number', '42'],
    ['an empty array', '[]'],
    ['an array of strings', '["a"]'],
  ])('rejects %s', (_, text) => {
    const result = readExifToolJson(text, { source: InputSource.Paste, now });

    expect(result).toEqual({ error: expect.any(String) });
  });
});
