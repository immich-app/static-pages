import ControlBar from '#lib/components/ControlBar/ControlBar.svelte';
import { test } from '#test/fixtures.js';
import { describe, expect, vi } from 'vitest';

describe('ControlBar', () => {
  test('closes on Escape', async ({ app, render }) => {
    const onClose = vi.fn();
    await render(ControlBar, { onClose });

    await app.pressKey('{Escape}');

    expect(onClose).toHaveBeenCalledOnce();
  });

  test.for([
    { name: 'closeOnEsc is false', props: { closeOnEsc: false, onClose: vi.fn() } },
    { name: 'it has no onClose', props: {} },
  ])('leaves Escape to the next bar when $name', async ({ props }, { app, render }) => {
    const onClose = vi.fn();
    await render(ControlBar, props);
    await render(ControlBar, { onClose });

    await app.pressKey('{Escape}');

    expect(onClose).toHaveBeenCalledOnce();
  });

  test('stops Escape after the first bar closes', async ({ app, render }) => {
    const onFirstClose = vi.fn();
    const onSecondClose = vi.fn();
    await render(ControlBar, { onClose: onFirstClose });
    await render(ControlBar, { onClose: onSecondClose });

    await app.pressKey('{Escape}');

    expect(onFirstClose).toHaveBeenCalledOnce();
    expect(onSecondClose).not.toHaveBeenCalled();
  });
});
