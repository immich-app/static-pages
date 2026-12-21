import SearchInput from '#lib/components/SearchInput/SearchInput.svelte';
import SearchField from '#test/components/SearchField.svelte';
import { test } from '#test/fixtures.js';
import { page } from 'vitest/browser';
import { afterEach, describe, expect, vi } from 'vitest';

describe('SearchInput', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test('is a search landmark labelled by its field', async ({ app, render }) => {
    await render(SearchField, {});

    await expect.element(page.getByRole('search')).toContainElement(app.field('Search albums').element());
  });

  test('clears the value and resets when the clear button is clicked', async ({ app, render }) => {
    const onReset = vi.fn();
    await render(SearchField, { onReset });
    await app.typeInField('Search albums', 'beach');

    await app.button('Clear').click();

    await expect.element(app.field('Search albums')).toHaveValue('');
    await expect.element(app.field('Search albums')).toHaveFocus();
    await expect.element(app.button('Clear')).not.toBeInTheDocument();
    expect(onReset).toHaveBeenCalledOnce();
  });

  test('hides the clear button while empty', async ({ app, render }) => {
    await render(SearchField, {});

    await expect.element(app.button('Clear')).not.toBeInTheDocument();
  });

  test('searches with the value on Enter', async ({ app, render }) => {
    const onSearch = vi.fn();
    await render(SearchField, { onSearch });
    await app.typeInField('Search albums', 'beach');
    onSearch.mockClear();

    await app.pressKey('{Enter}');

    expect(onSearch).toHaveBeenCalledExactlyOnceWith('beach');
  });

  test('searches with the value on every input', async ({ app, render }) => {
    const onSearch = vi.fn();
    await render(SearchField, { onSearch });

    await app.typeInField('Search albums', 'ab');

    expect(onSearch).toHaveBeenCalledTimes(2);
    expect(onSearch).toHaveBeenLastCalledWith('ab');
  });

  test('searches with the value without bind:value', async ({ app, render }) => {
    const onSearch = vi.fn();
    await render(SearchInput, { 'aria-label': 'Search', onSearch });

    await app.typeInField('Search', 'ab');

    expect(onSearch).toHaveBeenLastCalledWith('ab');
  });

  test('searches once after typing stops for the debounce time', async ({ app, render }) => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const onSearch = vi.fn();
    await render(SearchField, { onSearch, debounce: 300 });
    await app.typeInField('Search albums', 'beach');

    vi.advanceTimersByTime(299);
    expect(onSearch).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);

    expect(onSearch).toHaveBeenCalledExactlyOnceWith('beach');
  });

  test('cancels a pending debounced search on Enter', async ({ app, render }) => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const onSearch = vi.fn();
    await render(SearchField, { onSearch, debounce: 300 });
    await app.typeInField('Search albums', 'beach');

    await app.pressKey('{Enter}');
    vi.advanceTimersByTime(300);

    expect(onSearch).toHaveBeenCalledExactlyOnceWith('beach');
  });

  test('shows a loading spinner while loading', async ({ render }) => {
    await render(SearchInput, { 'aria-label': 'Search', loading: true });

    await expect.element(page.getByRole('status')).toBeInTheDocument();
  });

  test('sizes the loading spinner like the search icon', async ({ render }) => {
    await render(SearchField, { loading: true, fieldSize: 'large' });

    await expect.poll(() => page.getByRole('status').element().getBoundingClientRect().width).toBeCloseTo(28.8);
  });
});
