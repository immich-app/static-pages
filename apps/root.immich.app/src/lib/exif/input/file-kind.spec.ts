import { describe, expect, it } from 'vitest';
import { FileKind } from '#lib/exif/enums.js';
import { toFileKind } from './file-kind';

describe(toFileKind.name, () => {
  it.each([
    ['video/mp4', FileKind.Video],
    ['video/quicktime', FileKind.Video],
    ['image/heic', FileKind.Photo],
    ['image/png', FileKind.Photo],
    ['application/octet-stream', FileKind.File],
    [null, FileKind.File],
  ])('shows a %s file as a %s', (fileType, expected) => {
    expect(toFileKind(fileType)).toBe(expected);
  });
});
