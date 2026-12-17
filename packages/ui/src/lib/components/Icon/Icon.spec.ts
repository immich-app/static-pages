import Icon from '#lib/components/Icon/Icon.svelte';
import { test } from '#test/fixtures.js';
import { mdiStar } from '@mdi/js';
import { describe, expect } from 'vitest';

describe('Icon', () => {
  test('hides an unlabeled icon from assistive tech', async ({ render }) => {
    const { container } = await render(Icon, { icon: mdiStar });

    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).not.toHaveAttribute('role');
  });

  test.for([
    { name: 'title', props: { title: 'Favorite' } },
    { name: 'aria-label', props: { 'aria-label': 'Favorite' } },
  ])('exposes an icon labeled by $name as an image', async ({ props }, { app, render }) => {
    await render(Icon, { icon: mdiStar, ...props });

    await expect.element(app.image('Favorite')).not.toHaveAttribute('aria-hidden');
  });
});
