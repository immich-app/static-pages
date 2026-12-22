import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
import { test } from '#test/fixtures.js';
import { afterEach, describe, expect } from 'vitest';
import { cdp } from 'vitest/browser';

const emulateReducedMotion = (value: 'reduce' | 'no-preference') =>
  cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] });

describe('Skeleton', () => {
  afterEach(() => emulateReducedMotion('no-preference'));

  test.for([
    { name: 'pixels', props: { width: 120, height: 40 }, width: '120px', height: '40px' },
    { name: 'css lengths', props: { width: '50%', height: '3rem' }, width: '50%', height: '3rem' },
  ])('sizes from $name', async ({ props, width, height }, { app, render }) => {
    await render(Skeleton, props);

    await expect.element(app.skeleton()).toHaveStyle({ width, height });
  });

  test('sizes from a class', async ({ app, render }) => {
    await render(Skeleton, { class: 'h-8 w-24' });

    await expect.element(app.skeleton()).toHaveStyle({ width: '96px', height: '32px' });
  });

  test.for([
    { shape: 'rectangle', radius: '0px' },
    { shape: 'semi-round', radius: '6px' },
    { shape: 'round', radius: '3.40282e+38px' },
  ] as const)('draws the $shape shape', async ({ shape, radius }, { app, render }) => {
    await render(Skeleton, { width: 40, height: 40, shape });

    await expect.element(app.skeleton()).toHaveStyle({ borderRadius: radius });
  });

  test('is hidden from assistive tech', async ({ app, render }) => {
    await render(Skeleton, { width: 40, height: 40 });

    await expect.element(app.skeleton()).toHaveAttribute('aria-hidden', 'true');
  });

  test('pulses', async ({ app, render }) => {
    await render(Skeleton, { width: 40, height: 40 });

    await expect.element(app.skeleton()).toHaveStyle({ animationName: 'pulse' });
  });

  test('stops pulsing when the user prefers reduced motion', async ({ app, render }) => {
    await emulateReducedMotion('reduce');

    await render(Skeleton, { width: 40, height: 40 });

    await expect.element(app.skeleton()).toHaveStyle({ animationName: 'none' });
  });
});
