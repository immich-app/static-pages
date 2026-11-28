import { session } from '#lib/exif/session.svelte.js';
import { replaceState } from '$app/navigation';
import { TooltipProvider } from '@immich/ui';
import { afterEach, describe, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import Page from './+page.svelte';
import type { PageProps } from './$types';

const id = 'example-clock-and-gps-disagree';
const path = `/tools/datetime-analyzer/inputs/${id}`;

afterEach(() => {
  history.replaceState(null, '', location.pathname);
});

const renderPage = async () => {
  await session.restore();
  render(Page, { data: { id }, params: { id } } as PageProps, { wrapper: TooltipProvider });
};

const region = (name: string) => page.getByRole('region', { name, includeHidden: true });

describe('input detail page', () => {
  test('shows the steps on a phone by default, with the switch under the result', async () => {
    await page.viewport(390, 844);

    await renderPage();

    await expect.element(page.getByRole('tab', { name: 'Steps' })).toHaveAttribute('aria-selected', 'true');
    await expect.element(region('Steps')).toBeVisible();
    await expect.element(region('Tags')).not.toBeVisible();
    expect(page.getByRole('tab', { name: 'Decision' }).query()).toBeNull();
    const result = region('Result').element().getBoundingClientRect();
    const tabs = page.getByRole('tablist').element().getBoundingClientRect();
    expect(tabs.top).toBeGreaterThan(result.bottom - 1);
  });

  test('switches to the tags and puts the view in the address', async () => {
    await page.viewport(390, 844);
    await renderPage();

    await page.getByRole('tab', { name: 'Tags' }).click();

    await expect.element(region('Tags')).toBeVisible();
    await expect.element(region('Steps')).not.toBeVisible();
    expect(replaceState).toHaveBeenLastCalledWith(`${path}?view=tags`, {});
  });

  test('drops the default view from the address', async () => {
    history.replaceState(null, '', `${path}?view=tags`);
    await page.viewport(390, 844);
    await renderPage();

    await page.getByRole('tab', { name: 'Steps' }).click();

    expect(replaceState).toHaveBeenLastCalledWith(path, {});
  });

  test('opens the view named in the address', async () => {
    history.replaceState(null, '', `${path}?view=tags`);
    await page.viewport(390, 844);

    await renderPage();

    await expect.element(page.getByRole('tab', { name: 'Tags' })).toHaveAttribute('aria-selected', 'true');
    await expect.element(region('Tags')).toBeVisible();
  });

  test('shows the result on top and steps and tags side by side on a desktop', async () => {
    await page.viewport(1280, 900);

    await renderPage();

    const steps = region('Steps');
    const tags = region('Tags');
    await expect.element(steps).toBeVisible();
    await expect.element(tags).toBeVisible();
    expect(region('Result').element().getBoundingClientRect().bottom).toBeLessThan(
      steps.element().getBoundingClientRect().top,
    );
    await expect.element(page.getByRole('tablist', { includeHidden: true })).not.toBeVisible();
    const stepsBox = steps.element().getBoundingClientRect();
    const tagsBox = tags.element().getBoundingClientRect();
    expect(tagsBox.left).toBeGreaterThan(stepsBox.left);
    expect(stepsBox.width).toBeGreaterThan(tagsBox.width);
  });
});
