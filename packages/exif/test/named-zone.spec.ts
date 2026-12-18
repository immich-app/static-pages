import { describe, expect, it } from 'vitest';
import { getNamedZone } from '../src/index.js';

describe(getNamedZone.name, () => {
  it.each([
    { input: 'America/New_York', expected: 'America/New_York' },
    { input: 'UTC', expected: undefined },
    { input: 'Etc/UTC', expected: undefined },
    { input: 'UTC+2', expected: undefined },
    { input: '+02:00', expected: undefined },
    { input: 2, expected: undefined },
    { input: 'Mars/Olympus_Mons', expected: undefined },
    { input: null, expected: undefined },
    { input: 'local', expected: undefined },
    { input: 'Local', expected: undefined },
    { input: 'system', expected: undefined },
    { input: 'SYSTEM', expected: undefined },
    { input: 'default', expected: undefined },
    { input: 'Default', expected: undefined },
  ])('returns $expected for $input', ({ input, expected }) => {
    expect(getNamedZone(input)).toBe(expected);
  });
});
