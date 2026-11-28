import { describe, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import Page from './+page.svelte';

describe('tools page', () => {
  test.each([
    ['Datetime Analyzer', '/tools/datetime-analyzer'],
    ['Docker Compose Builder', '/docker-compose-builder'],
  ])('links to %s', async (name, href) => {
    render(Page);

    await expect.element(page.getByRole('link', { name: new RegExp(`^${name}`) })).toHaveAttribute('href', href);
  });
});
