import TestModal from '#test/components/TestModal.svelte';
import { test } from '#test/fixtures.js';
import { page } from 'vitest/browser';
import { describe, expect, vi } from 'vitest';

describe('Modal', () => {
  test('names the dialog with its title', async ({ render }) => {
    await render(TestModal, { title: 'Settings', onClose: () => {} });

    await expect.element(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
  });

  test('moves focus into the dialog on open', async ({ app, render }) => {
    await render(TestModal, { title: 'Settings', onClose: () => {} });

    await expect.element(app.modal('Settings')).toHaveFocus();
  });

  test('closes on the first Escape after open', async ({ app, render }) => {
    const onClose = vi.fn();
    await render(TestModal, { title: 'Settings', onClose });
    await expect.element(app.modal('Settings')).toHaveFocus();

    await app.pressKey('{Escape}');

    await expect.poll(() => onClose).toHaveBeenCalledOnce();
  });

  test('keeps Tab inside the dialog', async ({ app, render }) => {
    await render(TestModal, { title: 'Settings', onClose: () => {} });
    await expect.element(app.modal('Settings')).toHaveFocus();

    await app.pressTab();
    await app.pressTab();
    await app.pressTab();

    await expect.element(app.modalCloseButton('Settings')).toHaveFocus();
  });
});
