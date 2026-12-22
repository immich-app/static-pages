import { describe, expect, it } from 'vitest';
import { getBitsPerSample, getDuration, getLensModel } from '../../src/index.js';

describe(getLensModel.name, () => {
  it.each([
    { name: 'LensID', tags: { LensID: 'EF50mm', LensType: 'b', LensSpec: 'c', LensModel: 'd' }, expected: 'EF50mm' },
    { name: 'LensType', tags: { LensType: 'b', LensSpec: 'c', LensModel: 'd' }, expected: 'b' },
    { name: 'LensSpec', tags: { LensSpec: 'c', LensModel: 'd' }, expected: 'c' },
    { name: 'LensModel', tags: { LensModel: 'd' }, expected: 'd' },
    { name: 'a numeric LensModel', tags: { LensModel: 50 }, expected: '50' },
    { name: 'a padded name', tags: { LensModel: '  Zeiss 35mm  ' }, expected: 'Zeiss 35mm' },
    { name: 'no lens tags', tags: {}, expected: null },
    { name: 'a blank name', tags: { LensModel: ' '.repeat(3) }, expected: null },
    { name: 'a dashed placeholder', tags: { LensModel: '----' }, expected: null },
    { name: 'a padded dashed placeholder', tags: { LensModel: ' ---- ' }, expected: null },
    { name: 'an Unknown lens', tags: { LensModel: 'Unknown (0 1 2)' }, expected: null },
    { name: 'a placeholder LensID hiding a real model', tags: { LensID: '----', LensModel: 'Real' }, expected: null },
    { name: 'an empty LensID hiding a real model', tags: { LensID: '', LensModel: 'Real' }, expected: null },
  ])('returns $expected for $name', ({ tags, expected }) => {
    expect(getLensModel(tags)).toBe(expected);
  });
});

describe(getBitsPerSample.name, () => {
  it.each([
    { name: 'no tags', tags: {}, expected: null },
    { name: 'BitsPerSample', tags: { BitsPerSample: 8 }, expected: 8 },
    { name: 'BitsPerSample over the others', tags: { BitsPerSample: 8, ComponentBitDepth: 16 }, expected: 8 },
    { name: 'ComponentBitDepth', tags: { ComponentBitDepth: 16, BitDepth: 10 }, expected: 16 },
    { name: 'a numeric string pixel depth', tags: { ImagePixelDepth: '16' }, expected: 16 },
    { name: 'a multi value pixel depth', tags: { ImagePixelDepth: '8 8 8' }, expected: 8 },
    { name: 'BitDepth', tags: { BitDepth: 12, ColorBitDepth: 8 }, expected: 12 },
    { name: 'ColorBitDepth', tags: { ColorBitDepth: 10 }, expected: 10 },
    { name: 'a string that is not a number', tags: { ImagePixelDepth: 'deep', BitDepth: 12 }, expected: 12 },
    { name: 'the total of three channels', tags: { BitsPerSample: 24 }, expected: 8 },
    { name: 'the total of three wide channels', tags: { BitsPerSample: 48 }, expected: 16 },
    { name: 'a multiple of three below 24', tags: { BitsPerSample: 21 }, expected: 21 },
    { name: 'a value from 24 not divisible by three', tags: { BitsPerSample: 32 }, expected: 32 },
    { name: 'zero', tags: { BitsPerSample: 0, BitDepth: 8 }, expected: 0 },
  ])('returns $expected for $name', ({ tags, expected }) => {
    expect(getBitsPerSample(tags)).toBe(expected);
  });
});

describe(getDuration.name, () => {
  it.each([
    { name: 'seconds', tags: { Duration: 90.5 }, expected: 90_500 },
    { name: 'zero', tags: { Duration: 0 }, expected: 0 },
    { name: 'a numeric string', tags: { Duration: '12.25' }, expected: 12_250 },
    { name: 'a string with a unit', tags: { Duration: '12.5 s' }, expected: 12_500 },
    { name: 'a sub millisecond value', tags: { Duration: 0.0006 }, expected: 1 },
    { name: 'no duration', tags: {}, expected: null },
    { name: 'a non numeric string', tags: { Duration: 'long' }, expected: null },
    { name: 'a value object', tags: { Duration: { Value: 3, Scale: 1 } }, expected: null },
    { name: 'NaN', tags: { Duration: NaN }, expected: null },
    { name: 'infinity', tags: { Duration: Infinity }, expected: null },
  ])('returns $expected for $name', ({ tags, expected }) => {
    expect(getDuration(tags)).toBe(expected);
  });
});
