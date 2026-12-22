import { describe, expect, it } from 'vitest';
import { getAutoStackId } from '../../src/index.js';

describe(getAutoStackId.name, () => {
  it.each([
    { name: 'null tags', tags: null, expected: null },
    { name: 'no burst tags', tags: {}, expected: null },
    {
      name: 'BurstID first',
      tags: { BurstID: 'a', BurstUUID: 'b', CameraBurstID: 'c', MediaUniqueID: 'd' },
      expected: 'a',
    },
    { name: 'BurstUUID second', tags: { BurstUUID: 'b', CameraBurstID: 'c', MediaUniqueID: 'd' }, expected: 'b' },
    { name: 'CameraBurstID third', tags: { CameraBurstID: 'c', MediaUniqueID: 'd' }, expected: 'c' },
    { name: 'MediaUniqueID last', tags: { MediaUniqueID: 'd' }, expected: 'd' },
    { name: 'empty BurstID is kept', tags: { BurstID: '', BurstUUID: 'b' }, expected: '' },
  ])('returns $expected for $name', ({ tags, expected }) => {
    expect(getAutoStackId(tags)).toBe(expected);
  });
});
