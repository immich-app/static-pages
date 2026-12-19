import { TooltipProvider } from '@immich/ui';
import { describe, expect, test, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { MemoryStorage } from '#test/memory-storage.js';
import { DetailView, FileTimeSource, InputSource, TagFormat } from '#lib/exif/enums.js';
import { Session } from '#lib/exif/session.svelte.js';
import ResultDetail from './ResultDetail.svelte';

const input = {
  id: '0',
  source: InputSource.Paste,
  fileName: 'IMG_0001.jpg',
  fileType: null,
  tags: { DateTimeOriginal: '2024:06:01 14:30:00' },
  file: { createdAt: new Date('2024-06-02T00:00:00Z'), modifiedAt: new Date('2024-06-02T00:00:00Z') },
  detected: { format: TagFormat.Ungrouped, duplicates: [], sidecarFileName: null, fileTimes: FileTimeSource.Tags },
};

const newSession = async () => {
  const session = new Session({ storage: () => new MemoryStorage() });
  await session.restore();
  return session;
};

describe('ResultDetail', () => {
  test('describes an example', async () => {
    const session = await newSession();
    const item = session.getById('example-phone-photo');
    if (!item) {
      throw new Error('Example not found');
    }

    render(ResultDetail, { item, view: DetailView.Steps, onView: vi.fn() }, { wrapper: TooltipProvider });

    await expect.element(page.getByText('Phone photo', { exact: true })).toBeVisible();
    expect(page.getByText('Example', { exact: true }).query()).toBeNull();
    expect(page.getByText('image/heic', { exact: true }).query()).toBeNull();
  });

  test('marks each date and zone tag as used or skipped', async () => {
    const session = await newSession();
    const item = session.getById('example-clock-and-gps-disagree');
    if (!item) {
      throw new Error('Example not found');
    }

    render(ResultDetail, { item, view: DetailView.Tags, onView: vi.fn() }, { wrapper: TooltipProvider });

    const row = (tag: string) =>
      page
        .getByRole('region', { name: 'Tags' })
        .getByRole('listitem')
        .filter({ has: page.getByText(tag, { exact: true }) });
    const text = (tag: string) => row(tag).element().textContent;
    await expect.element(row('Make')).toBeVisible();
    expect(text('SubSecDateTimeOriginal')).toContain('Used for the date and time zone');
    expect(text('GPSDateTime')).toContain('Used for the time zone');
    expect(text('SubSecCreateDate')).toContain('Skipped: lower priority than SubSecDateTimeOriginal');
    expect(text('GeolocationTimeZone')).toContain('Skipped: lower priority than SubSecDateTimeOriginal - GPSDateTime');
    expect(text('Make')).not.toMatch(/Used|Skipped/);
  });

  test('lists date-like tags the engine ignores among the other tags', async () => {
    const session = await newSession();
    const [item] = await session.add([
      { ...input, tags: { ProfileDateTime: '2017:07:07 13:22:32', DateTimeOriginal: '2024:06:01 14:30:00' } },
    ]);
    render(ResultDetail, { item, view: DetailView.Tags, onView: vi.fn() }, { wrapper: TooltipProvider });

    const rows = page.getByRole('region', { name: 'Tags' }).getByRole('listitem');
    await expect.element(rows.first()).toBeVisible();
    expect(rows.first().element().textContent).toMatch(/ProfileDateTime.*Not read by the engine/);
    expect(rows.nth(1).element().textContent).toContain('DateTimeOriginal');
    expect(page.getByText(/ignored/).query()).toBeNull();
    expect(page.getByText('File tags', { exact: true }).query()).toBeNull();
  });

  test('shows every tag behind a switch', async () => {
    const session = await newSession();
    const [item] = await session.add([
      { ...input, tags: { Software: '17.5', DateTimeOriginal: '2024:06:01 14:30:00' } },
    ]);
    render(ResultDetail, { item, view: DetailView.Tags, onView: vi.fn() }, { wrapper: TooltipProvider });
    const tags = page.getByRole('region', { name: 'Tags' });
    await expect.element(tags.getByText('DateTimeOriginal', { exact: true })).toBeVisible();
    expect(tags.getByText('Software', { exact: true }).query()).toBeNull();

    await tags.getByRole('switch', { name: 'Show all tags' }).click();

    await expect.element(tags.getByText('Software', { exact: true })).toBeVisible();
  });
});
