import ContextMenuButton from '#lib/components/ContextMenu/ContextMenuButton.svelte';
import ContextMenu from '#lib/components/ContextMenu/ContextMenu.svelte';
import { MenuItemType, type MenuItems } from '#lib/types.js';
import { test } from '#test/fixtures.js';
import { render } from 'vitest-browser-svelte';
import { describe, expect, onTestFinished, vi } from 'vitest';

describe('ContextMenu', () => {
  test('does not run a disabled item', async ({ app }) => {
    const onAction = vi.fn();
    render(ContextMenu, {
      props: {
        onClose: vi.fn(),
        target: { x: 10, y: 10 },
        items: [{ title: 'Play original', disabled: true, onAction }],
      },
    });

    await app.menuItem('Play original').click({ force: true });

    await expect.element(app.menuItem('Play original')).toHaveAttribute('aria-disabled', 'true');
    expect(onAction).not.toHaveBeenCalled();
  });

  test('opens at a pointer position', async ({ app }) => {
    render(ContextMenu, {
      props: {
        onClose: vi.fn(),
        target: { x: 50, y: 100 },
        items: [{ title: 'Edit', onAction: vi.fn() }],
      },
    });

    await expect.element(app.menu()).toBeVisible();
    await expect.poll(() => Math.round(app.menu().element().getBoundingClientRect().left)).toBe(50);
    await expect.poll(() => Math.round(app.menu().element().getBoundingClientRect().top)).toBe(100);
  });

  test('opens inside the fullscreen element', async ({ app }) => {
    const viewer = document.createElement('section');
    document.body.append(viewer);
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => viewer });
    onTestFinished(() => {
      Reflect.deleteProperty(document, 'fullscreenElement');
      viewer.remove();
    });
    render(ContextMenu, {
      props: { onClose: vi.fn(), target: { x: 10, y: 10 }, items: [{ title: 'Slideshow', onAction: vi.fn() }] },
    });

    await expect.element(app.menu()).toBeVisible();
    expect(viewer.contains(app.menu().element())).toBe(true);
  });

  test('shows the description and shortcut of an item', async ({ app }) => {
    render(ContextMenu, {
      props: {
        onClose: vi.fn(),
        target: { x: 10, y: 10 },
        items: [
          { title: 'Download', description: 'Edited version', shortcuts: { key: 'd', shift: true }, onAction: vi.fn() },
        ],
      },
    });

    await expect.element(app.menuItem('Download')).toHaveAccessibleDescription('Edited version');
    await expect.element(app.menuItem('Download')).toHaveAttribute('aria-keyshortcuts', 'Shift+D');
    await expect.element(app.text('⇧D')).toBeVisible();
  });

  test('shows items that share a title', async ({ app }) => {
    render(ContextMenu, {
      props: {
        onClose: vi.fn(),
        target: { x: 10, y: 10 },
        items: [
          { title: 'Download', description: 'Original', onAction: vi.fn() },
          { title: 'Download', description: 'Edited', onAction: vi.fn() },
        ],
      },
    });

    await expect.element(app.menu()).toBeVisible();
    expect(app.menuItem('Download').elements()).toHaveLength(2);
  });

  test('collapses dividers left by hidden items', async ({ app }) => {
    const hidden = { title: 'Hidden', $if: () => false, onAction: vi.fn() };
    render(ContextMenu, {
      props: {
        onClose: vi.fn(),
        target: { x: 10, y: 10 },
        items: [
          hidden,
          MenuItemType.Divider,
          { title: 'Edit', onAction: vi.fn() },
          MenuItemType.Divider,
          hidden,
          MenuItemType.Divider,
          { title: 'Delete', onAction: vi.fn() },
        ],
      },
    });

    await expect.element(app.menuItem('Delete')).toBeVisible();
    expect(app.separators().elements()).toHaveLength(1);
  });
});

describe('ContextMenuButton', () => {
  const items: MenuItems = [{ title: 'Edit', onAction: vi.fn() }];

  test('runs onOpen when the menu opens', async ({ app, render }) => {
    const onOpen = vi.fn();
    await render(ContextMenuButton, { items, onOpen, 'aria-label': 'More' });

    await app.button('More').click();

    await expect.element(app.menuItem('Edit')).toBeVisible();
    expect(onOpen).toHaveBeenCalledOnce();
  });

  test('is hidden when every item is hidden', async ({ app, render }) => {
    await render(ContextMenuButton, {
      items: [{ title: 'Edit', $if: () => false, onAction: vi.fn() }, MenuItemType.Divider],
      'aria-label': 'More',
    });

    await expect.element(app.button('More')).not.toBeInTheDocument();
  });
});
