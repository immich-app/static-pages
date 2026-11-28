import { toFragment } from '#lib/exif/input/fragment.js';
import { session } from '#lib/exif/session.svelte.js';
import { goto } from '$app/navigation';
import { TooltipProvider } from '@immich/ui';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import Page from './+page.svelte';

const exifToolJson = (fileName: string) =>
  JSON.stringify([{ SourceFile: fileName, DateTimeOriginal: '2024:06:01 14:30:00', OffsetTimeOriginal: '+02:00' }]);

const immichPayload = {
  version: 1,
  source: 'immich' as const,
  serverVersion: '3.4.1',
  fileName: 'IMG_0100.jpg',
  fileType: 'image/jpeg',
  file: { createdAt: '2025-06-01T16:31:00.000Z', modifiedAt: '2025-06-01T16:32:00.000Z' },
  tags: { DateTimeOriginal: '2025:06:01 12:30:00', OffsetTimeOriginal: '-04:00' },
  sidecarTags: null,
  result: {
    dateTimeOriginal: '2025-06-01T16:30:00.000Z',
    localDateTime: '2025-06-01T12:30:00.000Z',
    timeZone: 'UTC-4',
    tag: 'DateTimeOriginal',
    trace: [],
  },
};

afterEach(() => {
  session.clear();
  history.replaceState(null, '', location.pathname);
});

const renderPage = async () => {
  await session.restore();
  render(Page, {}, { wrapper: TooltipProvider });
};

const onlyDetailPath = () => `/tools/datetime-analyzer/inputs/${session.items[0]?.input.id}`;

const headings = () =>
  page
    .getByRole('heading', { level: 2 })
    .elements()
    .map(({ textContent }) => textContent.trim());

const addFile = async (fileName: string) => {
  await page.getByRole('button', { name: 'Analyze your own' }).click();
  await page.getByRole('textbox', { name: 'ExifTool JSON' }).fill(exifToolJson(fileName));
  await page.getByRole('button', { name: 'Done' }).click();
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
};

describe('home page', () => {
  test('lists the examples before any input', async () => {
    await renderPage();

    await expect
      .element(page.getByRole('link', { name: /Phone photo/ }).first())
      .toHaveAttribute('href', '/tools/datetime-analyzer/inputs/example-phone-photo');
    expect(headings()).toEqual(['View examples']);
  });

  test('offers no remove button for an example', async () => {
    await renderPage();

    await expect.element(page.getByRole('link', { name: /Scanned photo/ })).toBeVisible();
    expect(page.getByRole('button', { name: /^Remove/ }).query()).toBeNull();
  });

  test('opens the analyze files modal from the call to action', async () => {
    await renderPage();
    expect(page.getByText(/analyzed in your browser/).query()).toBeNull();

    await page.getByRole('button', { name: 'Analyze your own' }).click();

    await expect.element(page.getByRole('dialog').getByText('Analyze files', { exact: true })).toBeVisible();
    await expect.element(page.getByRole('dialog').getByText(/Everything is analyzed in your browser/)).toBeVisible();

    await expect.element(page.getByRole('dialog').getByRole('textbox', { name: 'ExifTool JSON' })).toBeVisible();
    await expect.element(page.getByRole('dialog').getByRole('button', { name: 'How to get the JSON' })).toBeVisible();
  });

  test('lists your files above the examples', async () => {
    await renderPage();

    await addFile('IMG_0001.jpg');

    await expect.element(page.getByRole('heading', { name: 'Your files' })).toBeVisible();
    expect(headings()).toEqual(['Your files', 'View examples']);
  });

  test('adds more files from the modal', async () => {
    await renderPage();
    await addFile('IMG_0001.jpg');

    await addFile('IMG_0002.jpg');

    await expect.element(page.getByText('IMG_0001.jpg').first()).toBeVisible();
    await expect.element(page.getByText('IMG_0002.jpg').first()).toBeVisible();
  });

  test('shows the JSON box and one drop zone together', async () => {
    await renderPage();
    await page.getByRole('button', { name: 'Analyze your own' }).click();

    const dialog = page.getByRole('dialog');
    await expect.element(dialog.getByRole('textbox', { name: 'ExifTool JSON' })).toBeVisible();
    await expect.element(dialog.getByRole('button', { name: /Drop ExifTool JSON files/ })).toBeVisible();
    expect(dialog.getByRole('radio').query()).toBeNull();
  });

  test('adds a dropped JSON file from the shared drop zone', async () => {
    await renderPage();
    await page.getByRole('button', { name: 'Analyze your own' }).click();

    const fileInput = page.elementLocator(document.querySelector('input[type="file"]')!);
    await userEvent.upload(
      fileInput,
      new File([exifToolJson('IMG_0003.jpg')], 'exif.json', { type: 'application/json' }),
    );

    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect.element(page.getByRole('link', { name: /IMG_0003\.jpg/ })).toBeVisible();
  });

  test('ends the analyze files modal with full width cancel and done buttons', async () => {
    await renderPage();
    await page.getByRole('button', { name: 'Analyze your own' }).click();

    const dialog = page.getByRole('dialog');
    const cancel = dialog.getByRole('button', { name: 'Cancel' });
    const done = dialog.getByRole('button', { name: 'Done' });
    await expect.element(done).toBeDisabled();
    expect(dialog.getByRole('button', { name: 'Show the date' }).query()).toBeNull();
    const cancelBox = cancel.element().getBoundingClientRect();
    const doneBox = done.element().getBoundingClientRect();
    expect(Math.abs(cancelBox.width - doneBox.width)).toBeLessThan(2);
    expect(cancelBox.width + doneBox.width).toBeGreaterThan(dialog.element().getBoundingClientRect().width * 0.8);
  });

  test('opens the command instructions from the analyze files modal', async () => {
    await renderPage();
    await page.getByRole('button', { name: 'Analyze your own' }).click();

    await page.getByRole('dialog').getByRole('button', { name: 'How to get the JSON' }).click();

    await expect.element(page.getByRole('dialog').filter({ hasText: 'Out-File' })).toBeVisible();
  });

  test('lists each input with a link to its detail page', async () => {
    await renderPage();
    await addFile('IMG_0001.jpg');

    await addFile('IMG_0002.jpg');

    const [first, second] = session.items.map(({ input }) => `/tools/datetime-analyzer/inputs/${input.id}`);
    expect(first).not.toBe(second);
    await expect.element(page.getByRole('link', { name: /IMG_0001\.jpg/ })).toHaveAttribute('href', first);
    await expect.element(page.getByRole('link', { name: /IMG_0002\.jpg/ })).toHaveAttribute('href', second);
  });

  test('shows the confidence, not the date or zone, in the list', async () => {
    await renderPage();

    await addFile('IMG_0001.jpg');

    const row = page.getByRole('link', { name: /IMG_0001\.jpg/ });
    await expect.element(row).toBeVisible();
    expect(row.getByText('UTC+2').query()).toBeNull();
    await expect.element(row.getByText('High confidence', { exact: true })).toBeVisible();
    expect(row.getByText('Date and time zone confidence: High').query()).not.toBeNull();
  });

  test('opens the detail page of an input from an Immich link', async () => {
    history.replaceState(null, '', await toFragment(immichPayload));

    await renderPage();

    await vi.waitFor(() => expect(goto).toHaveBeenCalledWith(onlyDetailPath(), { replaceState: true }));
    expect(page.getByRole('dialog').query()).toBeNull();
  });

  test('clears every file and keeps the examples', async () => {
    await renderPage();
    await addFile('IMG_0001.jpg');

    await page.getByRole('button', { name: 'Clear all' }).click();

    await expect.element(page.getByRole('link', { name: /IMG_0001\.jpg/ })).not.toBeInTheDocument();
    await expect.element(page.getByRole('heading', { name: 'Your files' })).not.toBeInTheDocument();
    await expect.element(page.getByRole('link', { name: /Scanned photo/ })).toBeVisible();
  });

  test('refuses a photo and asks for its ExifTool JSON', async () => {
    await renderPage();
    await page.getByRole('button', { name: 'Analyze your own' }).click();

    const fileInput = page.elementLocator(document.querySelector('input[type="file"]')!);
    await userEvent.upload(fileInput, new File(['not json'], 'IMG_0001.jpg', { type: 'image/jpeg' }));

    await expect
      .element(page.getByText('IMG_0001.jpg: not a JSON file. Run ExifTool on it and add the JSON.'))
      .toBeVisible();
    await expect.element(page.getByRole('link', { name: /IMG_0001\.jpg/ })).not.toBeInTheDocument();
  });
});
