import { describe, expect, it } from 'vitest';
import { getTagList } from '../../src/index.js';

describe(getTagList.name, () => {
  it.each([
    { name: 'no keyword tags', tags: {}, expected: [] },
    { name: 'TagsList as strings', tags: { TagsList: [1, 'a/b'] }, expected: ['1', 'a/b'] },
    { name: 'empty TagsList blocks the fallbacks', tags: { TagsList: [], Keywords: 'x' }, expected: [] },
    {
      name: 'TagsList over HierarchicalSubject',
      tags: { TagsList: ['a'], HierarchicalSubject: ['b'] },
      expected: ['a'],
    },
    { name: 'hierarchy joined with slashes', tags: { HierarchicalSubject: ['a|b|c'] }, expected: ['a/b/c'] },
    { name: 'slash inside a level becomes a pipe', tags: { HierarchicalSubject: ['a/b|c'] }, expected: ['a|b/c'] },
    { name: 'numeric hierarchical subject', tags: { HierarchicalSubject: [2024] }, expected: ['2024'] },
    {
      name: 'HierarchicalSubject over Keywords',
      tags: { HierarchicalSubject: ['a'], Keywords: ['b'] },
      expected: ['a'],
    },
    { name: 'single keyword string', tags: { Keywords: 'beach' }, expected: ['beach'] },
    { name: 'keyword array', tags: { Keywords: ['beach', 7] }, expected: ['beach', '7'] },
    { name: 'single numeric keyword', tags: { Keywords: 7 }, expected: ['7'] },
    { name: 'zero keyword is dropped', tags: { Keywords: 0 }, expected: [] },
    { name: 'empty keyword string is dropped', tags: { Keywords: '' }, expected: [] },
  ])('returns $expected for $name', ({ tags, expected }) => {
    expect(getTagList(tags)).toEqual(expected);
  });
});
