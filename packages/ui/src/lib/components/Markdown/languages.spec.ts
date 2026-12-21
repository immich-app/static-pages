import { loadLanguage } from '#lib/components/Markdown/languages.js';
import { describe, expect, it } from 'vitest';

describe('loadLanguage', () => {
  it.each([
    { name: 'typescript', expected: 'typescript' },
    { name: 'ts', expected: 'typescript' },
    { name: 'js', expected: 'javascript' },
    { name: 'yaml', expected: 'yaml' },
  ])('should load $expected for $name', async ({ name, expected }) => {
    await expect(loadLanguage(name)).resolves.toMatchObject({ name: expected });
  });

  it.each(['klingon', 'constructor', ''])('should load nothing for "%s"', async (name) => {
    await expect(loadLanguage(name)).resolves.toBeUndefined();
  });
});
