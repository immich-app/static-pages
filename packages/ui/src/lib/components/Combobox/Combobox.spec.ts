import ComboboxField from '#test/components/ComboboxField.svelte';
import { test } from '#test/fixtures.js';
import { page } from 'vitest/browser';
import { describe, expect } from 'vitest';

const options = [
  { label: 'Angular', value: 'angular' },
  { label: 'React', value: 'react' },
  { label: 'Svelte', value: 'svelte' },
  { label: 'Vue', value: 'vue' },
];

const optionNames = () =>
  page
    .getByRole('option')
    .elements()
    .map((element) => element.textContent?.trim());

describe('Combobox', () => {
  test('filters options by label ignoring case', async ({ app, render }) => {
    await render(ComboboxField, { label: 'Framework', options });

    await app.typeInField('Framework', 'VE');

    await expect.poll(optionNames).toEqual(['Svelte']);
  });

  test('filters options with a custom filter', async ({ app, render }) => {
    const filter = (option: { value: string }, query: string) => option.value.startsWith(query);
    await render(ComboboxField, { label: 'Framework', options, filter });

    await app.typeInField('Framework', 'v');

    await expect.poll(optionNames).toEqual(['Vue']);
  });

  test('shows a message when no option matches', async ({ app, render }) => {
    await render(ComboboxField, { label: 'Framework', options });

    await app.typeInField('Framework', 'zz');

    await expect.element(app.text('No results')).toBeVisible();
    await expect.poll(optionNames).toEqual([]);
  });

  test('selects the highlighted option with the keyboard', async ({ app, render }) => {
    await render(ComboboxField, { label: 'Framework', options });
    await app.typeInField('Framework', 'a');

    await app.press('{ArrowDown}{Enter}');

    await expect.element(app.text('Value: react')).toBeVisible();
    await expect.element(app.combobox('Framework')).toHaveValue('React');
  });

  test('shows the label of the bound value', async ({ app, render }) => {
    await render(ComboboxField, { label: 'Framework', options, value: 'svelte' });

    await expect.element(app.combobox('Framework')).toHaveValue('Svelte');
  });

  test('updates the bound value when an option is clicked', async ({ app, render }) => {
    await render(ComboboxField, { label: 'Framework', options });
    await app.combobox('Framework').click();

    await app.option('Angular').click();

    await expect.element(app.text('Value: angular')).toBeVisible();
  });

  test('shows the label when the bound value changes outside', async ({ app, render }) => {
    await render(ComboboxField, { label: 'Framework', options, value: 'svelte' });

    await app.button('Pick Vue').click();

    await expect.element(app.combobox('Framework')).toHaveValue('Vue');
  });

  test('restores the selected label when closed with escape', async ({ app, render }) => {
    await render(ComboboxField, { label: 'Framework', options, value: 'svelte' });
    await app.typeInField('Framework', 'zz');

    await app.press('{Escape}');

    await expect.element(app.combobox('Framework')).toHaveValue('Svelte');
    await expect.element(app.text('Value: svelte')).toBeVisible();
  });
});
