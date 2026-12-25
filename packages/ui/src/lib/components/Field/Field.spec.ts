import DescribedField from '#test/components/DescribedField.svelte';
import { test } from '#test/fixtures.js';
import { describe, expect } from 'vitest';

describe('Field', () => {
  describe.each([
    { input: 'input' as const, control: 'field' as const },
    { input: 'switch' as const, control: 'switch' as const },
  ])('wrapping a $input', ({ input, control }) => {
    test('announces the helper text', async ({ app, render }) => {
      await render(DescribedField, { input, helperText: 'Must be unique' });

      await expect.element(app[control]('Name')).toHaveAccessibleDescription('Plain description Must be unique');
    });

    test('marks the control invalid', async ({ app, render }) => {
      await render(DescribedField, { input, invalid: true });

      await expect.element(app[control]('Name')).toHaveAttribute('aria-invalid', 'true');
    });

    test('leaves a valid control unmarked', async ({ app, render }) => {
      await render(DescribedField, { input });

      await expect.element(app[control]('Name')).not.toHaveAttribute('aria-invalid');
    });

    test('keeps a description the caller references', async ({ app, render }) => {
      await render(DescribedField, { input, hintId: 'env-hint' });

      await expect.element(app[control]('Name')).toHaveAccessibleDescription('Plain description Set by environment');
    });

    test('describes the control with a description holding a link', async ({ app, render }) => {
      await render(DescribedField, { input, linkDescription: true });

      await expect.element(app.link('the docs')).toBeVisible();
      await expect.element(app[control]('Name')).toHaveAccessibleDescription('See the docs');
    });
  });

  test('shows the unsaved change marker', async ({ app, render }) => {
    await render(DescribedField, { input: 'input', dirty: true });

    await expect.element(app.text('Unsaved change')).toBeVisible();
  });

  test('hides the unsaved change marker when unchanged', async ({ app, render }) => {
    await render(DescribedField, { input: 'input' });

    await expect.element(app.text('Unsaved change')).not.toBeInTheDocument();
  });
});
