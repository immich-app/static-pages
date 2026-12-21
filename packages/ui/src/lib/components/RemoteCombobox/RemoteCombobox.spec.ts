import RemoteComboboxField from '#test/components/RemoteComboboxField.svelte';
import { test } from '#test/fixtures.js';
import { page } from 'vitest/browser';
import { describe, expect, vi } from 'vitest';

type Person = { id: string; name: string };
type Search = (query: string, options: { signal: AbortSignal }) => Promise<Person[]>;

const alice = { id: '1', name: 'Alice' };
const bob = { id: '2', name: 'Bob' };
const people = [alice, bob];

const searchByName: Search = (query) =>
  Promise.resolve(people.filter(({ name }) => name.toLowerCase().includes(query.toLowerCase())));

const newPendingSearch = () => {
  const requests: { query: string; signal: AbortSignal; resolve: (people: Person[]) => void }[] = [];
  const search: Search = (query, { signal }) => {
    const { promise, resolve } = Promise.withResolvers<Person[]>();
    requests.push({ query, signal, resolve });
    return promise;
  };

  return { requests, search };
};

const optionNames = () =>
  page
    .getByRole('option')
    .elements()
    .map((element) => element.textContent?.trim());

describe('RemoteCombobox', () => {
  test('searches once for a burst of typing', async ({ app, render }) => {
    const search = vi.fn(searchByName);
    await render(RemoteComboboxField, { label: 'Person', search, delay: 1500 });

    await app.typeInField('Person', 'a');
    await app.press('l');

    await expect.poll(optionNames, { timeout: 5000 }).toEqual(['Alice']);
    expect(search.mock.calls.map(([query]) => query)).toEqual(['al']);
  });

  test('loads results for an empty search when opened', async ({ app, render }) => {
    await render(RemoteComboboxField, { label: 'Person', search: searchByName });

    await app.combobox('Person').click();

    await expect.poll(optionNames).toEqual(['Alice', 'Bob']);
  });

  test('shows a spinner until the search answers', async ({ app, render }) => {
    const { requests, search } = newPendingSearch();
    await render(RemoteComboboxField, { label: 'Person', search });

    await app.typeInField('Person', 'zz');

    await expect.element(app.spinner()).toBeVisible();
    await expect.element(app.text('No results')).not.toBeInTheDocument();

    await expect.poll(() => requests.length).toBe(1);
    requests[0].resolve([]);

    await expect.element(app.text('No results')).toBeVisible();
    await expect.element(app.spinner()).not.toBeInTheDocument();
  });

  test('ignores the answer of an older search', async ({ app, render }) => {
    const { requests, search } = newPendingSearch();
    await render(RemoteComboboxField, { label: 'Person', search });
    await app.typeInField('Person', 'a');
    await expect.poll(() => requests.length).toBe(1);
    await app.press('l');
    await expect.poll(() => requests.length).toBe(2);

    requests[1].resolve([alice]);
    requests[0].resolve([bob]);

    await expect.poll(optionNames).toEqual(['Alice']);
    expect(requests.map(({ query, signal }) => [query, signal.aborted])).toEqual([
      ['a', true],
      ['al', false],
    ]);
  });

  test('shows a message when the search fails', async ({ app, render }) => {
    const search: Search = () => Promise.reject(new Error('offline'));
    await render(RemoteComboboxField, { label: 'Person', search });

    await app.typeInField('Person', 'al');

    await expect.element(app.text('Search failed')).toBeVisible();
  });

  test('binds the picked item', async ({ app, render }) => {
    await render(RemoteComboboxField, { label: 'Person', search: searchByName });
    await app.combobox('Person').click();

    await app.option('Bob').click();

    await expect.element(app.text('Selected: Bob')).toBeVisible();
    await expect.element(app.combobox('Person')).toHaveValue('Bob');
  });

  test('keeps the selected label when a new search leaves it out', async ({ app, render }) => {
    await render(RemoteComboboxField, { label: 'Person', search: searchByName, selected: alice });
    await app.combobox('Person').click();
    await app.press('bo');
    await expect.poll(optionNames).toEqual(['Bob']);

    await app.press('{Escape}');

    await expect.element(app.combobox('Person')).toHaveValue('Alice');
    await expect.element(app.text('Selected: Alice')).toBeVisible();
  });
});
