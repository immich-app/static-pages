import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import * as detailPage from './inputs/[id]/+page.js';
import * as layout from './+layout.js';

const redirects = readFileSync(new URL('../../../../static/_redirects', import.meta.url), 'utf8').split('\n');

describe('datetime analyzer routes', () => {
  test('renders in the browser only', () => {
    expect(layout.ssr).toBe(false);
  });

  test('serves a detail page reload from the app fallback', () => {
    expect(detailPage.prerender).toBe(false);
    expect(redirects).toContain('/tools/datetime-analyzer/inputs/* /200 200');
  });

  test('does not serve the old exif tool address', () => {
    expect(redirects.filter((rule) => rule.startsWith('/tools/exif'))).toEqual([]);
  });
});
