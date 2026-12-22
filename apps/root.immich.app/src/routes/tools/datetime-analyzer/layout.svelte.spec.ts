import { goto } from '$app/navigation';
import { page as appPage } from '$app/state';
import { FileTimeSource, InputSource, TagFormat } from '#lib/exif/enums.js';
import { session } from '#lib/exif/session.svelte.js';
import { TooltipProvider } from '@immich/ui';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { cleanup, render } from 'vitest-browser-svelte';
import Layout from './+layout.svelte';

const id = 'example-phone-photo';

const renderLayout = async (params: Record<string, string> = {}) => {
  appPage.params = params;
  await session.restore();
  render(Layout, {}, { wrapper: TooltipProvider });
};

const ownInput = {
  id: 'own',
  source: InputSource.Paste,
  fileName: 'IMG_0001.jpg',
  fileType: null,
  tags: { DateTimeOriginal: '2024:06:01 14:30:00' },
  file: { createdAt: new Date('2024-06-02T00:00:00Z'), modifiedAt: new Date('2024-06-02T00:00:00Z') },
  detected: { format: TagFormat.Ungrouped, duplicates: [], sidecarFileName: null, fileTimes: FileTimeSource.Tags },
};

const bar = () => page.getByRole('navigation').first();

beforeEach(() => {
  appPage.params = {};
});

afterEach(() => {
  appPage.params = {};
});

describe('datetime analyzer layout', () => {
  test('goes back to the tools page', async () => {
    await renderLayout();

    await page.getByRole('button', { name: 'Back' }).click();

    expect(goto).toHaveBeenCalledWith('/tools');
  });

  test('titles the app bar', async () => {
    await renderLayout();

    await expect.element(page.getByRole('heading', { level: 1, name: 'Datetime Analyzer' })).toBeVisible();
    expect(bar().element().className).toContain('rounded-full');
    expect(page.getByRole('navigation', { name: 'Breadcrumbs' }).query()).toBeNull();
  });

  test('leaves the engine version out of the app bar', async () => {
    await renderLayout();

    await expect.element(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(page.getByText(/@immich\/exif/).query()).toBeNull();
  });

  describe('on a detail page', () => {
    test('titles the square bar with the file name alone', async () => {
      await renderLayout({ id });

      await expect.element(page.getByRole('heading', { level: 1, name: 'IMG_4411.HEIC' })).toBeVisible();
      expect(bar().getByText('Datetime Analyzer', { exact: true }).query()).toBeNull();
      expect(bar().element().className).toContain('rounded-none');
    });

    test('goes back to the list', async () => {
      await renderLayout({ id });

      await page.getByRole('button', { name: 'Back' }).click();

      expect(goto).toHaveBeenCalledWith('/tools/datetime-analyzer');
    });

    test('shows breadcrumbs under the bar', async () => {
      await renderLayout({ id });

      const crumbs = page.getByRole('navigation', { name: 'Breadcrumbs' });
      await expect.element(crumbs).toBeVisible();
      expect(crumbs.element().textContent?.replaceAll(/\s+/g, ' ').trim()).toBe('Tools Datetime Analyzer');
      await expect.element(crumbs.getByRole('link', { name: 'Tools' })).toHaveAttribute('href', '/tools');
      await expect
        .element(crumbs.getByRole('link', { name: 'Datetime Analyzer' }))
        .toHaveAttribute('href', '/tools/datetime-analyzer');
    });

    test('offers no remove for an example', async () => {
      await renderLayout({ id });

      await expect.element(page.getByRole('navigation', { name: 'Breadcrumbs' })).toBeVisible();
      expect(page.getByRole('button', { name: 'Remove' }).query()).toBeNull();
    });

    test('removes your own file from the sub header and goes back to the list', async () => {
      await session.restore();
      const [item] = await session.add([ownInput]);
      await renderLayout({ id: item.input.id });

      await page.getByRole('button', { name: 'Remove' }).click();

      expect(session.getById(item.input.id)).toBeUndefined();
      expect(goto).toHaveBeenCalledWith('/tools/datetime-analyzer');
    });

    test('keeps the sub header as tall as it is with the remove button', async () => {
      await session.restore();
      const [item] = await session.add([ownInput]);
      const subHeaderHeight = async (itemId: string) => {
        await renderLayout({ id: itemId });
        const crumbs = page.getByRole('navigation', { name: 'Breadcrumbs' });
        await expect.element(crumbs).toBeVisible();
        const height = crumbs.element().parentElement?.getBoundingClientRect().height;
        cleanup();
        return height;
      };

      const withRemove = await subHeaderHeight(item.input.id);
      const withoutRemove = await subHeaderHeight(id);

      expect(withoutRemove).toBe(withRemove);
      session.remove(item.input.id);
    });
  });
});
