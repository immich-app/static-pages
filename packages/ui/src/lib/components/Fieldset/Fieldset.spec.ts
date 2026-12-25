import NestedFieldsets from '#test/components/NestedFieldsets.svelte';
import { test } from '#test/fixtures.js';
import { describe, expect } from 'vitest';

describe('Fieldset', () => {
  test('names the group by its label and description', async ({ app, render }) => {
    await render(NestedFieldsets, { enabled: true, clipEnabled: true });

    await expect.element(app.group('Smart search')).toHaveAccessibleDescription('Search by content');
  });

  test('disables every field inside when the parent toggle is off', async ({ app, render }) => {
    await render(NestedFieldsets, { enabled: false, clipEnabled: true });

    await expect.element(app.switch('Smart search enabled')).toBeDisabled();
    await expect.element(app.field('Max distance')).toBeDisabled();
    await expect.element(app.field('Native input')).toBeDisabled();
  });

  test('disables the second level when only its own toggle is off', async ({ app, render }) => {
    await render(NestedFieldsets, { enabled: true, clipEnabled: false });

    await expect.element(app.switch('Smart search enabled')).toBeEnabled();
    await expect.element(app.field('Max distance')).toBeDisabled();
  });

  test('enables the fields again when the parent toggle turns on', async ({ app, render }) => {
    await render(NestedFieldsets, { enabled: false, clipEnabled: true });

    await app.switch('Machine learning').click();

    await expect.element(app.switch('Smart search enabled')).toBeEnabled();
    await expect.element(app.field('Max distance')).toBeEnabled();
    await expect.element(app.field('Native input')).toBeEnabled();
  });
});
