import { describe, expect, it } from 'vitest';
import { hasGeo } from '../../src/index.js';

describe(hasGeo.name, () => {
  it.each([
    { name: 'numeric coordinates', tags: { GPSLatitude: 48.85, GPSLongitude: 2.35 }, expected: true },
    { name: 'string coordinates', tags: { GPSLatitude: '48.85', GPSLongitude: '-2.35' }, expected: true },
    { name: 'zero latitude only', tags: { GPSLatitude: 0, GPSLongitude: 5 }, expected: true },
    { name: 'zero longitude only', tags: { GPSLatitude: 5, GPSLongitude: 0 }, expected: true },
    { name: 'null island', tags: { GPSLatitude: 0, GPSLongitude: 0 }, expected: false },
    { name: 'missing coordinates', tags: {}, expected: false },
    { name: 'missing longitude', tags: { GPSLatitude: 5 }, expected: false },
    { name: 'non numeric string', tags: { GPSLatitude: 'north', GPSLongitude: '2' }, expected: false },
    { name: 'empty strings', tags: { GPSLatitude: '', GPSLongitude: '' }, expected: false },
  ])('returns $expected for $name', ({ tags, expected }) => {
    expect(hasGeo(tags)).toBe(expected);
  });
});
