import { describe, expect, it } from 'vitest';
import { ExifOrientation, hasTaggedFaces, orientRegionInfo, type RegionInfo } from '../../src/index.js';

const newRegionInfo = (area: Partial<RegionInfo['RegionList'][number]['Area']> = {}): RegionInfo => ({
  AppliedToDimensions: { W: 4000, H: 3000, Unit: 'pixel' },
  RegionList: [
    { Name: 'Ada', Type: 'Face', Area: { X: 0.25, Y: 0.125, W: 0.5, H: 0.25, Unit: 'normalized', ...area } },
  ],
});

describe(hasTaggedFaces.name, () => {
  it.each([
    { name: 'a region list', tags: { RegionInfo: newRegionInfo() }, expected: true },
    { name: 'no RegionInfo', tags: {}, expected: false },
    { name: 'an empty region list', tags: { RegionInfo: { ...newRegionInfo(), RegionList: [] } }, expected: false },
    {
      name: 'no applied dimensions',
      tags: {
        RegionInfo: {
          ...newRegionInfo(),
          AppliedToDimensions: undefined as unknown as RegionInfo['AppliedToDimensions'],
        },
      },
      expected: undefined,
    },
  ])('returns $expected for $name', ({ tags, expected }) => {
    expect(hasTaggedFaces(tags)).toBe(expected);
  });
});

describe(orientRegionInfo.name, () => {
  it.each([
    {
      name: 'no orientation',
      orientation: undefined,
      area: { X: 0.25, Y: 0.125, W: 0.5, H: 0.25 },
      dimensions: { W: 4000, H: 3000 },
    },
    {
      name: 'horizontal',
      orientation: ExifOrientation.Horizontal,
      area: { X: 0.25, Y: 0.125, W: 0.5, H: 0.25 },
      dimensions: { W: 4000, H: 3000 },
    },
    {
      name: 'mirror horizontal',
      orientation: ExifOrientation.MirrorHorizontal,
      area: { X: 0.75, Y: 0.125, W: 0.5, H: 0.25 },
      dimensions: { W: 4000, H: 3000 },
    },
    {
      name: 'rotate 180',
      orientation: ExifOrientation.Rotate180,
      area: { X: 0.75, Y: 0.875, W: 0.5, H: 0.25 },
      dimensions: { W: 4000, H: 3000 },
    },
    {
      name: 'mirror vertical',
      orientation: ExifOrientation.MirrorVertical,
      area: { X: 0.25, Y: 0.875, W: 0.5, H: 0.25 },
      dimensions: { W: 4000, H: 3000 },
    },
    {
      name: 'mirror horizontal rotate 270',
      orientation: ExifOrientation.MirrorHorizontalRotate270CW,
      area: { X: 0.125, Y: 0.25, W: 0.25, H: 0.5 },
      dimensions: { W: 3000, H: 4000 },
    },
    {
      name: 'rotate 90',
      orientation: ExifOrientation.Rotate90CW,
      area: { X: 0.875, Y: 0.25, W: 0.25, H: 0.5 },
      dimensions: { W: 3000, H: 4000 },
    },
    {
      name: 'mirror horizontal rotate 90',
      orientation: ExifOrientation.MirrorHorizontalRotate90CW,
      area: { X: 0.875, Y: 0.75, W: 0.25, H: 0.5 },
      dimensions: { W: 3000, H: 4000 },
    },
    {
      name: 'rotate 270',
      orientation: ExifOrientation.Rotate270CW,
      area: { X: 0.125, Y: 0.75, W: 0.25, H: 0.5 },
      dimensions: { W: 3000, H: 4000 },
    },
  ])('returns the oriented region for $name', ({ orientation, area, dimensions }) => {
    const result = orientRegionInfo(newRegionInfo(), orientation);

    expect(result.RegionList[0].Area).toEqual({ ...area, Unit: 'normalized' });
    expect(result.AppliedToDimensions).toEqual({ ...dimensions, Unit: 'pixel' });
    expect(result.RegionList[0].Name).toBe('Ada');
  });

  it('converts string coordinates to numbers', () => {
    const result = orientRegionInfo(
      newRegionInfo({ X: '0.25', Y: '0.125', W: '0.5', H: '0.25' }),
      ExifOrientation.MirrorHorizontal,
    );

    expect(result.RegionList[0].Area).toEqual({ X: 0.75, Y: 0.125, W: 0.5, H: 0.25, Unit: 'normalized' });
  });

  it('leaves the input untouched', () => {
    const input = newRegionInfo();

    orientRegionInfo(input, ExifOrientation.Rotate90CW);

    expect(input).toEqual(newRegionInfo());
  });
});
