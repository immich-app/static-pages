import { describe, expect, it } from 'vitest';
import { validate, validateRange } from '../../src/index.js';

describe(validate.name, () => {
  it.each([
    { name: 'a number', value: 5, expected: 5 },
    { name: 'zero', value: 0, expected: 0 },
    { name: 'false', value: false, expected: false },
    { name: 'the postgres int max', value: 2_147_483_647, expected: 2_147_483_647 },
    { name: 'the postgres int min', value: -2_147_483_648, expected: -2_147_483_648 },
    { name: 'the first array item', value: [7, 8], expected: 7 },
    { name: 'an object', value: { a: 1 }, expected: { a: 1 } },
    { name: 'a string', value: '5', expected: null },
    { name: 'an array of strings', value: ['5'], expected: null },
    { name: 'an empty array', value: [], expected: null },
    { name: 'null', value: null, expected: null },
    { name: 'undefined', value: undefined, expected: null },
    { name: 'NaN', value: NaN, expected: null },
    { name: 'infinity', value: Infinity, expected: null },
    { name: 'negative infinity', value: -Infinity, expected: null },
    { name: 'one above the int max', value: 2_147_483_648, expected: null },
    { name: 'one below the int min', value: -2_147_483_649, expected: null },
  ])('returns $expected for $name', ({ value, expected }) => {
    expect(validate(value)).toEqual(expected);
  });
});

describe(validateRange.name, () => {
  it.each([
    { name: 'inside the range', value: 5, expected: 5 },
    { name: 'the minimum', value: 1, expected: 1 },
    { name: 'the maximum', value: 10, expected: 10 },
    { name: 'a fraction rounded up', value: 2.6, expected: 3 },
    { name: 'a fraction rounded down', value: 2.4, expected: 2 },
    { name: 'below the minimum', value: 0.9, expected: null },
    { name: 'above the maximum', value: 10.1, expected: null },
    { name: 'undefined', value: undefined, expected: null },
    { name: 'NaN', value: NaN, expected: null },
  ])('returns $expected for $name', ({ value, expected }) => {
    expect(validateRange(value, 1, 10)).toBe(expected);
  });
});
