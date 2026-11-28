import { afterEach, describe, expect, test, vi } from 'vitest';
import { MemoryStorage } from '#test/memory-storage.js';
import { FileTimeSource, InputSource, TagFormat } from '#lib/exif/enums.js';
import type { EngineInput } from './input/types';
import { Session } from './session.svelte';

const newInput = (overrides: Partial<EngineInput> = {}): EngineInput => ({
  id: 'from-reader',
  source: InputSource.Paste,
  fileName: 'IMG_0001.jpg',
  fileType: 'image/jpeg',
  tags: { DateTimeOriginal: '2024:06:01 14:30:00', OffsetTimeOriginal: '+02:00' },
  file: { createdAt: new Date('2024-06-02T08:00:00.000Z'), modifiedAt: new Date('2024-06-02T09:00:00.000Z') },
  detected: { format: TagFormat.Ungrouped, duplicates: [], sidecarFileName: null, fileTimes: FileTimeSource.Tags },
  ...overrides,
});

const immich = { serverVersion: '3.4.1' };

const storedText = (storage: Storage) =>
  Array.from({ length: storage.length }, (_, index) => storage.getItem(storage.key(index) ?? '')).join('\n');

const newSession = (storage: Storage) => new Session({ storage: () => storage });

const reload = async (storage: Storage) => {
  const sut = newSession(storage);
  await sut.restore();
  return sut;
};

afterEach(() => {
  vi.useRealTimers();
});

describe('Session', () => {
  describe('restore', () => {
    test('remembers when each file was added', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date('2026-11-27T10:00:00.000Z'));
      const storage = new MemoryStorage();
      const [added] = await newSession(storage).add([newInput()]);
      vi.setSystemTime(new Date('2026-11-28T10:00:00.000Z'));

      const sut = await reload(storage);

      expect(added.addedAt).toEqual(new Date('2026-11-27T10:00:00.000Z'));
      expect(sut.items.map(({ addedAt }) => addedAt)).toEqual([new Date('2026-11-27T10:00:00.000Z')]);
    });

    test('brings back the inputs added before a reload', async () => {
      const storage = new MemoryStorage();
      const [added] = await newSession(storage).add([
        newInput({ source: InputSource.Immich, sidecarTags: { CreateDate: '2024:06:01 14:30:00' }, immich }),
      ]);

      const sut = await reload(storage);

      expect(sut.items.map(({ input }) => input)).toEqual([
        {
          id: added.input.id,
          source: InputSource.Immich,
          fileName: 'IMG_0001.jpg',
          fileType: 'image/jpeg',
          tags: { DateTimeOriginal: '2024:06:01 14:30:00', OffsetTimeOriginal: '+02:00' },
          sidecarTags: { CreateDate: '2024:06:01 14:30:00' },
          file: { createdAt: new Date('2024-06-02T08:00:00.000Z'), modifiedAt: new Date('2024-06-02T09:00:00.000Z') },
          detected: {
            format: TagFormat.Ungrouped,
            duplicates: [],
            sidecarFileName: null,
            fileTimes: FileTimeSource.Tags,
          },
          immich,
        },
      ]);
    });

    test('computes the results again instead of storing them', async () => {
      const storage = new MemoryStorage();
      await newSession(storage).add([newInput()]);

      const sut = await reload(storage);

      expect(sut.items[0].run.summary?.timeZone).toBe('UTC+2');
      expect(storedText(storage)).not.toMatch(/"(run|summary|trace)"/);
    });

    test('restores an input stored with the result Immich had', async () => {
      const storage = new MemoryStorage();
      const [item] = await newSession(storage).add([newInput({ source: InputSource.Immich, immich })]);
      const key = `immich-exif:v1:input:${item.input.id}`;
      const stored = JSON.parse(storage.getItem(key) ?? '{}') as { immich: object };
      storage.setItem(key, JSON.stringify({ ...stored, immich: { ...stored.immich, result: { timeZone: 'UTC' } } }));

      const sut = await reload(storage);

      expect(sut.items.map(({ input }) => input.immich)).toEqual([immich]);
    });

    test.each([
      { name: 'invalid JSON', value: '{not json' },
      { name: 'a wrong shape', value: JSON.stringify({ fileName: 42 }) },
    ])('drops an entry with $name', async ({ value }) => {
      const storage = new MemoryStorage();
      const [broken, kept] = await newSession(storage).add([
        newInput({ fileName: 'broken.jpg' }),
        newInput({ fileName: 'kept.jpg' }),
      ]);
      storage.setItem(`immich-exif:v1:input:${broken.input.id}`, value);

      const sut = await reload(storage);

      expect(sut.items.map(({ input }) => input.id)).toEqual([kept.input.id]);
    });

    test('ignores inputs stored by another version', async () => {
      const storage = new MemoryStorage();
      storage.setItem('immich-exif:v0:index', JSON.stringify(['old']));
      storage.setItem('immich-exif:v0:input:old', JSON.stringify(newInput()));

      const sut = await reload(storage);

      expect(sut.items).toEqual([]);
    });

    test('starts empty when storage is not available', async () => {
      const sut = new Session({
        storage: () => {
          throw new DOMException('denied', 'SecurityError');
        },
      });

      await sut.restore();

      expect(sut.items).toEqual([]);
    });
  });

  describe('remove', () => {
    test('forgets one input', async () => {
      const storage = new MemoryStorage();
      const sut = newSession(storage);
      const [first, second] = await sut.add([newInput({ fileName: 'a.jpg' }), newInput({ fileName: 'b.jpg' })]);

      sut.remove(first.input.id);

      expect(sut.items.map(({ input }) => input.id)).toEqual([second.input.id]);
      const reloaded = await reload(storage);
      expect(reloaded.items.map(({ input }) => input.id)).toEqual([second.input.id]);
    });
  });

  describe('examples', () => {
    test('never stores the examples', async () => {
      const storage = new MemoryStorage();

      const sut = await reload(storage);

      expect(sut.getById('example-phone-photo')?.example?.label).toBe('Phone photo');
      expect(sut.items).toEqual([]);
      expect(storage.length).toBe(0);
    });

    test('keeps the examples when the inputs are cleared', async () => {
      const sut = await reload(new MemoryStorage());
      await sut.add([newInput()]);

      sut.clear();

      expect(sut.items).toEqual([]);
      expect(sut.examples).toHaveLength(7);
    });

    test('cannot remove an example', async () => {
      const sut = await reload(new MemoryStorage());

      sut.remove('example-phone-photo');

      expect(sut.getById('example-phone-photo')).toBeDefined();
    });
  });

  describe('clear', () => {
    test('forgets every input', async () => {
      const storage = new MemoryStorage();
      const sut = newSession(storage);
      await sut.add([newInput({ fileName: 'a.jpg' }), newInput({ fileName: 'b.jpg' })]);

      sut.clear();

      expect(sut.items).toEqual([]);
      const reloaded = await reload(storage);
      expect(reloaded.items).toEqual([]);
      expect(storage.length).toBe(0);
    });
  });
});
