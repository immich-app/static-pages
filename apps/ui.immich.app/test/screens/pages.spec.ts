import { screenshot } from '@futo-org/squint/playwright';
import { test } from '../medium/fixtures.js';

const pages = [
  { name: 'home', path: '/' },
  { name: 'introduction', path: '/introduction' },
  { name: 'getting-started', path: '/getting-started' },
  ...['app-shell', 'navbar', 'table', 'card', 'breadcrumbs', 'table-of-contents', 'page-footer-navigation'].map(
    (slug) => ({ name: `components/${slug}`, path: `/components/${slug}` }),
  ),
];

for (const { name, path } of pages) {
  test(name, async ({ app, page }, testInfo) => {
    await app.visit(path);
    await screenshot(page, testInfo, `pages/${name}`);
  });
}
