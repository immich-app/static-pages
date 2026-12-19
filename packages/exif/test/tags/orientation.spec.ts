import { describe, expect, it } from 'vitest';
import { ExifOrientation, getHeifOrientation, getImageDimensions, isOrientationSidewards } from '../../src/index.js';

describe(isOrientationSidewards.name, () => {
  it.each([
    { orientation: 1, expected: false },
    { orientation: 2, expected: false },
    { orientation: 3, expected: false },
    { orientation: 4, expected: false },
    { orientation: 5, expected: true },
    { orientation: 6, expected: true },
    { orientation: 7, expected: true },
    { orientation: 8, expected: true },
    { orientation: 0, expected: false },
    { orientation: 9, expected: false },
  ])('returns $expected for orientation $orientation', ({ orientation, expected }) => {
    expect(isOrientationSidewards(orientation)).toBe(expected);
  });
});

describe(getImageDimensions.name, () => {
  it.each([
    { name: 'an ImageSize string', tags: { ImageSize: '4000x3000' }, expected: { width: 4000, height: 3000 } },
    {
      name: 'ImageSize over width and height',
      tags: { ImageSize: '4000x3000', ImageWidth: 1, ImageHeight: 2 },
      expected: { width: 4000, height: 3000 },
    },
    {
      name: 'a space separated ImageSize',
      tags: { ImageSize: '4000 3000', ImageWidth: 10, ImageHeight: 20 },
      expected: { width: 10, height: 20 },
    },
    {
      name: 'a numeric ImageSize',
      tags: { ImageSize: 4000, ImageWidth: 10, ImageHeight: 20 },
      expected: { width: 10, height: 20 },
    },
    {
      name: 'a half empty ImageSize',
      tags: { ImageSize: '4000x', ImageWidth: 10, ImageHeight: 20 },
      expected: { width: 10, height: 20 },
    },
    {
      name: 'a zero ImageSize',
      tags: { ImageSize: '0x0', ImageWidth: 10, ImageHeight: 20 },
      expected: { width: 10, height: 20 },
    },
    { name: 'width and height only', tags: { ImageWidth: 10, ImageHeight: 20 }, expected: { width: 10, height: 20 } },
    { name: 'no dimensions', tags: {}, expected: { width: undefined, height: undefined } },
    { name: 'width without height', tags: { ImageWidth: 10 }, expected: { width: 10, height: undefined } },
  ])('returns the size for $name', ({ tags, expected }) => {
    expect(getImageDimensions(tags)).toStrictEqual(expected);
  });
});

describe(getHeifOrientation.name, () => {
  it.each([
    { name: 'rotation 0', tags: { Rotation: 0 }, expected: ExifOrientation.Horizontal },
    { name: 'rotation 1', tags: { Rotation: 1 }, expected: ExifOrientation.Rotate270CW },
    { name: 'rotation 2', tags: { Rotation: 2 }, expected: ExifOrientation.Rotate180 },
    { name: 'rotation 3', tags: { Rotation: 3 }, expected: ExifOrientation.Rotate90CW },
    { name: 'rotation 4', tags: { Rotation: 4 }, expected: null },
    { name: 'a string rotation', tags: { Rotation: '1' as unknown as number }, expected: null },
    { name: 'no rotation', tags: {}, expected: null },
  ])('returns $expected for $name', ({ tags, expected }) => {
    expect(getHeifOrientation(tags)).toBe(expected);
  });
});
