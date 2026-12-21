import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
import { test } from '#test/fixtures.js';
import { mdiPlus } from '@mdi/js';
import { describe, expect, vi } from 'vitest';

describe('EmptyState', () => {
  test('shows the title and description', async ({ app, render }) => {
    await render(EmptyState, { title: 'No albums', description: 'Create an album to organize your photos' });

    await expect.element(app.text('No albums')).toBeVisible();
    await expect.element(app.text('Create an album to organize your photos')).toBeVisible();
  });

  test('runs the action when its button is clicked', async ({ app, render }) => {
    const onAction = vi.fn();
    const action = { title: 'Create album', icon: mdiPlus, onAction };
    await render(EmptyState, { description: 'No albums', action });

    await app.button('Create album').click();

    expect(onAction).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ action }));
  });

  test('links the action when it has an href', async ({ app, render }) => {
    await render(EmptyState, { description: 'No libraries', action: { title: 'New library', href: '/libraries/new' } });

    await expect.element(app.link('New library')).toHaveAttribute('href', '/libraries/new');
  });

  test('hides the action when its condition is false', async ({ app, render }) => {
    await render(EmptyState, {
      description: 'No albums',
      action: { title: 'Create album', onAction: vi.fn(), $if: () => false },
    });

    await expect.element(app.button('Create album')).not.toBeInTheDocument();
  });
});
