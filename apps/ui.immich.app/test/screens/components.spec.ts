import { screenshot } from '@futo-org/squint/playwright';
import { readdirSync } from 'node:fs';
import { test } from '../medium/fixtures.js';

const slugs = readdirSync(new URL('../../src/routes/(docs)/components', import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const slugify = (title: string) =>
  title
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-|-$/g, '');

for (const slug of slugs) {
  test(slug, async ({ app }, testInfo) => {
    await app.visit(`/components/${slug}`);

    for (const card of await app.exampleCards.all()) {
      const title = (await card.getAttribute('aria-label')) ?? '';
      await screenshot(card, testInfo, `components/${slug}/${slugify(title)}`, { mask: [app.animatedProgress] });
    }
  });
}
