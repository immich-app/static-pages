import { z } from 'zod';
import { Constants } from '#lib/exif/constants.js';
import { FileTimeSource, InputSource, TagFormat } from '#lib/exif/enums.js';
import { parseJson } from '../input/json';
import type { EngineInput } from '../input/types';

export type StorageSource = () => Storage | undefined;

const { Prefix, IndexKey, InputKeyPrefix, TooLarge, Unavailable } = Constants.Storage;

const TagsSchema = z.record(z.string(), z.unknown());

const DetectedSchema = z.object({
  format: z.enum(TagFormat),
  duplicates: z.array(z.string()),
  sidecarFileName: z.string().nullable(),
  fileTimes: z.enum(FileTimeSource),
});

export const InputSchema = z.object({
  id: z.string(),
  source: z.enum(InputSource),
  fileName: z.string(),
  fileType: z.string().nullable(),
  tags: TagsSchema,
  sidecarTags: TagsSchema.optional(),
  file: z.object({ createdAt: z.coerce.date(), modifiedAt: z.coerce.date() }),
  detected: DetectedSchema,
  immich: z.object({ serverVersion: z.string() }).optional(),
});

const StoredInputSchema = InputSchema.extend({ addedAt: z.coerce.date() });

const IndexSchema = z.array(z.string());

const inputKey = (id: string) => `${Prefix}${InputKeyPrefix}${id}`;
const indexKey = `${Prefix}${IndexKey}`;

export const createInputStore = (source: StorageSource) => {
  const storage = () => {
    try {
      return source();
    } catch {
      return;
    }
  };

  const readKey = (key: string) => {
    try {
      return parseJson(storage()?.getItem(key) ?? '');
    } catch {
      return;
    }
  };

  const writeKey = (key: string, value: unknown): { error?: string } => {
    const target = storage();
    if (!target) {
      return { error: Unavailable };
    }

    try {
      target.setItem(key, JSON.stringify(value));
      return {};
    } catch (error) {
      return { error: error instanceof DOMException && error.name === 'QuotaExceededError' ? TooLarge : Unavailable };
    }
  };

  const removeKey = (key: string) => {
    try {
      storage()?.removeItem(key);
    } catch {
      return;
    }
  };

  const readIndex = () => IndexSchema.safeParse(readKey(indexKey)).data ?? [];

  return {
    load: () => {
      const index = readIndex();
      const stored: { input: EngineInput; addedAt: Date }[] = [];
      for (const id of index) {
        const parsed = StoredInputSchema.safeParse(readKey(inputKey(id)));
        if (!parsed.success) {
          removeKey(inputKey(id));
          continue;
        }

        const { addedAt, ...input } = parsed.data;
        stored.push({ input, addedAt });
      }

      if (stored.length < index.length) {
        writeKey(
          indexKey,
          stored.map(({ input }) => input.id),
        );
      }

      return stored;
    },

    save: (input: EngineInput) => {
      const addedAt = new Date();
      const saved = writeKey(inputKey(input.id), { ...input, addedAt });
      if (saved.error) {
        return { ...saved, addedAt };
      }

      const indexed = writeKey(indexKey, [...readIndex(), input.id]);
      if (indexed.error) {
        removeKey(inputKey(input.id));
      }

      return { ...indexed, addedAt };
    },

    remove: (id: string) => {
      removeKey(inputKey(id));
      writeKey(
        indexKey,
        readIndex().filter((existing) => existing !== id),
      );
    },

    clear: () => {
      for (const id of readIndex()) {
        removeKey(inputKey(id));
      }

      removeKey(indexKey);
    },
  };
};
