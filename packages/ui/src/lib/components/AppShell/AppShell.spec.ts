import AppShell from '#lib/components/AppShell/AppShell.svelte';
import { test } from '#test/fixtures.js';
import { createRawSnippet } from 'svelte';
import { describe, expect } from 'vitest';

const children = createRawSnippet(() => ({ render: () => '<p>Page content</p>' }));

describe('AppShell', () => {
  test('renders the content inside the main landmark', async ({ app, render }) => {
    await render(AppShell, { children });

    await expect.element(app.main()).toHaveTextContent('Page content');
  });
});
