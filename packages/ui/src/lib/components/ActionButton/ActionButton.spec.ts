import ActionButton from '#lib/components/ActionButton/ActionButton.svelte';
import { test } from '#test/fixtures.js';
import { describe, expect, vi } from 'vitest';

describe('ActionButton', () => {
  const action = { title: 'Restore', description: 'Removal scheduled for May 1', onAction: vi.fn() };

  test('shows the description as the tooltip of a button', async ({ app, render }) => {
    await render(ActionButton, { action, type: 'button' });

    await app.button('Restore').hover();

    await expect.element(app.text('Removal scheduled for May 1')).toBeVisible();
  });

  test('shows the description as the tooltip of an icon', async ({ app, render }) => {
    await render(ActionButton, { action });

    await app.button('Restore').hover();

    await expect.element(app.text('Removal scheduled for May 1')).toBeVisible();
  });
});
