import { TooltipProvider } from '@immich/ui';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { MemoryStorage } from '#test/memory-storage.js';
import { FileTimeSource, InputSource, TagFormat } from '#lib/exif/enums.js';
import { Session } from '#lib/exif/session.svelte.js';
import ResultRows from './ResultRows.svelte';

const newSession = async () => {
  const session = new Session({ storage: () => new MemoryStorage() });
  await session.restore();
  return session;
};

const renderExamples = async () => {
  const session = await newSession();
  return render(ResultRows, { items: session.examples });
};

const ownInput = {
  id: '0',
  source: InputSource.JsonFile,
  fileName: 'PXL_20261127_124112345.LONG_EXPOSURE-01.COVER.jpg',
  fileType: 'image/jpeg',
  tags: { DateTimeOriginal: '2024:06:01 14:30:00' },
  file: { createdAt: new Date('2024-06-02T00:00:00Z'), modifiedAt: new Date('2024-06-02T00:00:00Z') },
  detected: { format: TagFormat.Ungrouped, duplicates: [], sidecarFileName: null, fileTimes: FileTimeSource.Tags },
};

const text = (element: Element) => element.textContent?.replaceAll(/\s+/g, ' ').trim();

const lineCount = (element: Element) => {
  const lineHeight = Number(getComputedStyle(element).lineHeight.replace('px', ''));
  return Math.round(element.getBoundingClientRect().height / lineHeight);
};

const columns = (row: Element) => {
  const main = row.querySelector('[data-row-main]');
  const confidence = row.querySelector('[data-row-confidence]');
  if (!main || !confidence) {
    throw new Error('Row columns not found');
  }

  return { main: [...main.children], confidence };
};

afterEach(() => {
  vi.useRealTimers();
});

describe('ResultRows', () => {
  test('shows the label and file name of an example, without a badge or description', async () => {
    await renderExamples();

    const row = page.getByRole('link', { name: /Phone clock and GPS disagree/ });
    const { main } = columns(row.element());
    expect(main.map((line) => text(line))).toEqual(['Phone clock and GPS disagree', 'IMG_20261127_124112.jpg']);
    expect(row.getByText('Example', { exact: true }).query()).toBeNull();
  });

  test('stacks the confidence marks on the right', async () => {
    await renderExamples();

    const row = page.getByRole('link', { name: /Phone clock and GPS disagree/ });
    const { main, confidence } = columns(row.element());
    expect(main.some((line) => line.contains(confidence))).toBe(false);
    expect(text(confidence)).toBe('Date: High Zone: Medium');
    const [date, zone] = [...confidence.querySelectorAll('[data-confidence-dot]')].map((dot) =>
      dot.getBoundingClientRect(),
    );
    expect(zone.top).toBeGreaterThanOrEqual(date.bottom - 1);
    expect(Math.abs(zone.left - date.left)).toBeLessThan(1);
    expect(row.getByText('UTC−5', { exact: true }).query()).toBeNull();
  });

  test.each([
    { name: 'Phone photo', dots: 1, text: 'High confidence', label: 'Date and time zone confidence: High' },
    { name: 'Phone clock and GPS disagree', dots: 2, text: 'Date: High', label: 'Zone: Medium' },
    { name: 'Camera photo without GPS', dots: 1, text: 'Date: High', label: 'Date: High' },
  ])('shows $dots confidence mark for $name', async ({ name, dots, text: visible, label }) => {
    await renderExamples();

    const row = page.getByRole('link', { name: new RegExp(`^${name} `) });
    const { confidence } = columns(row.element());
    expect(confidence.querySelectorAll('[data-confidence-dot]')).toHaveLength(dots);
    await expect.element(row.getByText(visible, { exact: true })).toBeVisible();
    expect(row.getByText(label, { exact: true }).query()).not.toBeNull();
  });

  test('shows the name and added time of your own file', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-27T10:00:00.000Z'));
    const session = await newSession();
    const [item] = await session.add([ownInput]);
    vi.setSystemTime(new Date('2026-11-27T12:00:00.000Z'));
    render(ResultRows, { items: [item] }, { wrapper: TooltipProvider });

    const row = page.getByRole('link', { name: /PXL_20261127/ });
    await expect.element(row).toBeVisible();
    const { main } = columns(row.element());
    expect(main.map((line) => text(line))).toEqual([
      'PXL_20261127_124112345.LONG_EXPOSURE-01.COVER.jpg',
      'Added 2 hours ago',
    ]);
    expect(row.getByText('Example').query()).toBeNull();
  });

  test('says when your own file could not be saved', async () => {
    const session = await newSession();
    const [item] = await session.add([ownInput]);
    render(ResultRows, { items: [{ ...item, saveError: 'Too large to remember in this browser.' }] });

    const row = page.getByRole('link', { name: /PXL_20261127/ });
    const { main } = columns(row.element());
    expect(text(main[1])).toBe('Not saved: Too large to remember in this browser.');
  });

  test('has no remove button in the row', async () => {
    const session = await newSession();
    const [item] = await session.add([ownInput]);
    render(ResultRows, { items: [item] }, { wrapper: TooltipProvider });

    await expect.element(page.getByRole('link', { name: /PXL_20261127/ })).toBeVisible();
    expect(page.getByRole('button').query()).toBeNull();
  });

  test('keeps every row two lines tall without overflow on a phone', async () => {
    await page.viewport(390, 844);
    const session = await newSession();
    const [item] = await session.add([ownInput]);
    render(ResultRows, { items: [item, ...session.examples] }, { wrapper: TooltipProvider });
    await expect.element(page.getByRole('link').first()).toBeVisible();

    const rows = page.getByRole('link').all();
    expect(rows.length).toBe(8);
    for (const row of rows) {
      const { main } = columns(row.element());
      expect(main.map((line) => lineCount(line))).toEqual([1, 1]);
      expect(row.element().scrollWidth).toBeLessThanOrEqual(row.element().clientWidth);
    }
    const list = page.getByRole('list').element();
    expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
  });
});
