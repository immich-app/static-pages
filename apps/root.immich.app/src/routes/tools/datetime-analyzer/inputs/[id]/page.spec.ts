import { Session } from '#lib/exif/session.svelte.js';
import { isRedirect } from '@sveltejs/kit';
import { beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { MemoryStorage } from '#test/memory-storage.js';
import { FileTimeSource, InputSource, TagFormat } from '#lib/exif/enums.js';

const input = {
  id: 'from-reader',
  source: InputSource.Paste,
  fileName: 'IMG_0001.jpg',
  fileType: null,
  tags: { DateTimeOriginal: '2024:06:01 14:30:00' },
  file: { createdAt: new Date('2024-06-02T00:00:00Z'), modifiedAt: new Date('2024-06-02T00:00:00Z') },
  detected: { format: TagFormat.Ungrouped, duplicates: [], sidecarFileName: null, fileTimes: FileTimeSource.Tags },
};

let storage: MemoryStorage;

beforeAll(() => import('./+page'), 30_000);

beforeEach(() => {
  vi.resetModules();
  storage = new MemoryStorage();
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
});

const loadPage = async (id: string) => {
  const { load } = await import('./+page');
  return load({ params: { id } } as Parameters<typeof load>[0]);
};

const redirectOf = async (loading: Promise<unknown>) => {
  try {
    await loading;
  } catch (error) {
    return isRedirect(error) ? error.location : error;
  }
};

describe('input detail page', () => {
  test('returns to the list when the input is unknown', async () => {
    await expect(redirectOf(loadPage('7'))).resolves.toBe('/tools/datetime-analyzer');
  });

  test('loads an input that is open', async () => {
    const { session } = await import('#lib/exif/session.svelte.js');
    const [item] = await session.add([input]);

    const data = await loadPage(item.input.id);

    expect(data).toEqual({ id: item.input.id });
  });

  test('loads an example on a cold load', async () => {
    const data = await loadPage('example-phone-photo');

    expect(data).toEqual({ id: 'example-phone-photo' });
  });

  test('restores an input after a reload', async () => {
    const [item] = await new Session({ storage: () => storage }).add([input]);

    const data = await loadPage(item.input.id);

    expect(data).toEqual({ id: item.input.id });
  });
});
