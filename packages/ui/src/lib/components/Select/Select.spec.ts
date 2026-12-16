import SelectField from '#test/components/SelectField.svelte';
import { test } from '#test/fixtures.js';
import { describe, expect } from 'vitest';

describe('Select', () => {
  test('opens when two options share the same index and value digits', async ({ app, render }) => {
    const options = Array.from({ length: 60 }, (_, index) => String(index));
    options[5] = '55';
    options[55] = '5';
    await render(SelectField, { label: 'Work item', options });

    await app.selectOption('Work item', '55');

    await expect.element(app.combobox('Work item')).toHaveTextContent('55');
  });
});
