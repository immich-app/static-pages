import TestForm from '#test/components/TestForm.svelte';
import { test } from '#test/fixtures.js';
import { describe, expect, vi } from 'vitest';

const saved = { name: 'Immich', enabled: false, codecs: ['h264', 'hevc'] };

describe('Form', () => {
  test('disables Save and Reset until something changed', async ({ app, render }) => {
    await render(TestForm, { saved, onSubmit: vi.fn() });

    await expect.element(app.button('Save')).toBeDisabled();
    await expect.element(app.button('Reset')).toBeDisabled();
  });

  test('marks only the edited field as unsaved', async ({ app, render }) => {
    await render(TestForm, { saved, onSubmit: vi.fn() });

    await app.switch('Enabled').click();

    await expect.element(app.text('Unsaved change')).toBeVisible();
    await expect.element(app.button('Save')).toBeEnabled();
  });

  test('treats a reordered list as unchanged when asked', async ({ app, render }) => {
    await render(TestForm, { saved, onSubmit: vi.fn() });

    await app.field('Codecs').fill('hevc,h264');

    await expect.element(app.text('Unsaved change')).not.toBeInTheDocument();
  });

  test('saves the draft on Enter', async ({ app, render }) => {
    const onSubmit = vi.fn();
    await render(TestForm, { saved, onSubmit });

    await app.field('Name').fill('Photos');
    await app.pressKey('{Enter}');

    await expect.poll(() => onSubmit).toHaveBeenCalledExactlyOnceWith({ ...saved, name: 'Photos' });
  });

  test('ignores a second save while the first is pending', async ({ app, render }) => {
    const { promise, resolve } = Promise.withResolvers<void>();
    const onSubmit = vi.fn(() => promise);
    await render(TestForm, { saved, onSubmit });
    await app.switch('Enabled').click();

    await app.button('Save').click();
    await app.pressKey('{Enter}');

    await expect.element(app.button('Save')).toBeDisabled();
    resolve();
    await expect.poll(() => onSubmit).toHaveBeenCalledOnce();
  });

  test('reset returns every field to the saved value', async ({ app, render }) => {
    await render(TestForm, { saved, onSubmit: vi.fn() });
    await app.field('Name').fill('Photos');

    await app.button('Reset').click();

    await expect.element(app.field('Name')).toHaveValue('Immich');
    await expect.element(app.button('Save')).toBeDisabled();
  });

  test('reset to a default marks the fields that differ from saved', async ({ app, render }) => {
    await render(TestForm, { saved, defaults: { ...saved, name: 'Default' }, onSubmit: vi.fn() });

    await app.button('Reset to default').click();

    await expect.element(app.field('Name')).toHaveValue('Default');
    await expect.element(app.text('Unsaved change')).toBeVisible();
  });
});
