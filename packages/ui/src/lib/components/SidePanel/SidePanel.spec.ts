import TestSidePanel from '#test/components/TestSidePanel.svelte';
import { test } from '#test/fixtures.js';
import { describe, expect, vi } from 'vitest';

describe('SidePanel', () => {
  test('names the panel and its sections with real headings', async ({ app, render }) => {
    await render(TestSidePanel, {});

    await app.button('Show info').click();

    await expect.element(app.sidePanel('Info')).toBeVisible();
    await expect.element(app.heading('Info', 2)).toBeVisible();
    await expect.element(app.heading('Details', 3)).toBeVisible();
  });

  test('moves focus into the panel on open', async ({ app, render }) => {
    await render(TestSidePanel, {});

    await app.button('Show info').click();

    await expect.element(app.sidePanel('Info')).toHaveFocus();
  });

  test('returns focus to the trigger on close', async ({ app, render }) => {
    await render(TestSidePanel, {});
    await app.button('Show info').click();

    await app.button('Close').click();

    await expect.element(app.button('Show info')).toHaveFocus();
  });

  test('closes on Escape while focus is inside', async ({ app, render }) => {
    const onClose = vi.fn();
    await render(TestSidePanel, { onClose });
    await app.button('Show info').click();
    await expect.element(app.sidePanel('Info')).toHaveFocus();

    await app.pressKey('{Escape}');

    await expect.poll(() => onClose).toHaveBeenCalledOnce();
  });

  test('ignores Escape while focus is on the page', async ({ app, render }) => {
    const onClose = vi.fn();
    await app.resizeWindow(1024);
    await render(TestSidePanel, { onClose });
    await app.button('Show info').click();
    await app.button('Elsewhere').click();

    await app.pressKey('{Escape}');

    await expect.element(app.sidePanel('Info')).toBeVisible();
    expect(onClose).not.toHaveBeenCalled();
  });

  test('does not trap Tab inside the panel', async ({ app, render }) => {
    await render(TestSidePanel, {});
    await app.button('Show info').click();
    await app.button('Edit people').click();
    await app.button('Back').click();
    await expect.element(app.button('Edit people')).toHaveFocus();

    await app.pressTab();

    await expect.element(app.sidePanel('Info')).not.toHaveFocus();
    expect(app.sidePanel('Info').element().contains(document.activeElement)).toBe(false);
  });

  test('closes a stacked sub-panel before its parent on Escape', async ({ app, render }) => {
    const onClose = vi.fn();
    await render(TestSidePanel, { onClose });
    await app.button('Show info').click();
    await app.button('Edit people').click();
    await expect.element(app.sidePanel('People')).toHaveFocus();

    await app.pressKey('{Escape}');

    await expect.element(app.sidePanel('People')).not.toBeInTheDocument();
    await expect.element(app.sidePanel('Info')).toBeVisible();
    expect(onClose).not.toHaveBeenCalled();
  });

  test('gives a stacked sub-panel a back button instead of close', async ({ app, render }) => {
    await render(TestSidePanel, {});
    await app.button('Show info').click();

    await app.button('Edit people').click();

    await expect.element(app.sidePanel('People').getByRole('button', { name: 'Back' })).toBeVisible();
    await expect.element(app.sidePanel('People').getByRole('button', { name: 'Close' })).not.toBeInTheDocument();
  });
});
