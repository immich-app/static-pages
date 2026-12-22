import { beforeEach, describe, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { MemoryStorage } from '#test/memory-storage.js';
import { FileTimeSource, InputSource, TagFormat } from '#lib/exif/enums.js';
import type { EngineInput } from '#lib/exif/input/types.js';
import { Session } from '#lib/exif/session.svelte.js';
import ResultCard from './ResultCard.svelte';

const offsetTags = { DateTimeOriginal: '2024:06:01 14:30:00', OffsetTimeOriginal: '+02:00' };

const newInput = (overrides: Partial<EngineInput> = {}): EngineInput => ({
  id: '0',
  source: InputSource.Paste,
  fileName: 'IMG_0001.jpg',
  fileType: null,
  tags: offsetTags,
  file: { createdAt: new Date('2024-06-02T00:00:00Z'), modifiedAt: new Date('2024-06-02T00:00:00Z') },
  detected: { format: TagFormat.Ungrouped, duplicates: [], sidecarFileName: null, fileTimes: FileTimeSource.Tags },
  ...overrides,
});

const newSession = async () => {
  const session = new Session({ storage: () => new MemoryStorage() });
  await session.restore();
  return session;
};

const renderInput = async (input: EngineInput) => {
  const session = await newSession();
  const [item] = await session.add([input]);
  return render(ResultCard, { item });
};

const renderExample = async (slug: string) => {
  const session = await newSession();
  const item = session.getById(`example-${slug}`);
  if (!item) {
    throw new Error('Example not found');
  }

  return render(ResultCard, { item });
};

const renderClockAndGpsExample = () => renderExample('clock-and-gps-disagree');

describe('ResultCard', () => {
  beforeEach(async () => {
    await page.viewport(1280, 900);
  });

  test('shows only the answer of the new parser', async () => {
    await renderInput(newInput());

    await expect.element(page.getByText('2:30:00 PM', { exact: true })).toBeVisible();
    await expect.element(page.getByText('Saturday, June 1, 2024')).toBeVisible();
    expect(page.getByText(/Decided by/).elements()).toHaveLength(0);
    expect(page.getByRole('table').query()).toBeNull();
    expect(page.getByRole('status').query()).toBeNull();
  });

  test('puts each confidence badge under its own part', async () => {
    await renderClockAndGpsExample();

    await expect
      .element(page.getByRole('group', { name: 'Date and time' }).getByText('High confidence · 97/100'))
      .toBeVisible();
    await expect
      .element(page.getByRole('group', { name: 'Time zone' }).getByText('Medium confidence · 70/100'))
      .toBeVisible();
  });

  test('leaves the confidence reasons out', async () => {
    await renderClockAndGpsExample();

    await expect.element(page.getByText(/Medium confidence/)).toBeVisible();
    expect(page.getByText(/The time zone comes from the gap/).elements()).toHaveLength(0);
  });

  test('says when there is no time zone', async () => {
    await renderInput(newInput({ tags: { DateTimeOriginal: '2024:06:01 14:30:00' } }));

    const zone = page.getByRole('group', { name: 'Time zone' });
    await expect.element(zone.getByText('No time zone')).toBeVisible();
    expect(zone.getByText(/confidence/).elements()).toHaveLength(0);
  });

  test('puts the time zone beside the date on a desktop', async () => {
    await renderClockAndGpsExample();

    const date = page.getByRole('group', { name: 'Date and time' }).element().getBoundingClientRect();
    const zone = page.getByRole('group', { name: 'Time zone' }).element().getBoundingClientRect();
    expect(zone.left).toBeGreaterThan(date.right - 1);
    expect(zone.left - date.right).toBeLessThan(64);
    expect(page.getByText('=', { exact: true }).query()).toBeNull();
    expect(page.getByRole('list', { name: 'Date and time sources' }).query()).toBeNull();
  });

  test('stacks the time zone under the date on a phone', async () => {
    await page.viewport(390, 844);

    await renderClockAndGpsExample();

    const date = page.getByRole('group', { name: 'Date and time' }).element().getBoundingClientRect();
    const zone = page.getByRole('group', { name: 'Time zone' }).element().getBoundingClientRect();
    expect(zone.top).toBeGreaterThan(date.bottom - 1);
  });

  test('fits a phone screen without scrolling sideways', async () => {
    await page.viewport(390, 844);

    const { container } = await renderClockAndGpsExample();

    await expect.element(page.getByRole('group', { name: 'Time zone' })).toBeVisible();
    expect(container.scrollWidth).toBeLessThanOrEqual(390);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390);
  });
});
