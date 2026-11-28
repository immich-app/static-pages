import type { RawTags } from '@immich/exif';
import { z } from 'zod';
import { FileTimeSource, InputSource, TagFormat } from '#lib/exif/enums.js';
import { Constants } from '#lib/exif/constants.js';
import { parseExifToolDate } from './exiftool-date';
import { parseJson } from './json';
import type { EngineInput, ReadResult } from './types';

type ReadOptions = { source: InputSource; now: Date };

type FlatRecord = { tags: RawTags; format: TagFormat; duplicates: string[] };

const RecordSchema = z.record(z.string(), z.unknown());
const RecordsSchema = z.union([RecordSchema, z.array(RecordSchema).min(1)]);

export const readExifToolJson = (text: string, options: ReadOptions): ReadResult => {
  const records = RecordsSchema.safeParse(parseJson(text));
  if (!records.success) {
    return { error: 'Expected ExifTool JSON: one object, or an array of objects, one per file.' };
  }

  const list = Array.isArray(records.data) ? records.data : [records.data];
  return {
    inputs: toInputs(
      list.map((record) => flatten(record)),
      options,
    ),
  };
};

export const toInputs = (records: FlatRecord[], { source, now }: ReadOptions): EngineInput[] => {
  const sidecars = records.filter((record) => isSidecar(record.tags));
  const media = records.filter((record) => !isSidecar(record.tags));
  const paired = new Set<FlatRecord>();

  const inputs = media.map((record, index) => {
    const fileName = getFileName(record.tags);
    const sidecar = sidecars.find((candidate) => isSidecarOf(getFileName(candidate.tags), fileName));
    if (sidecar) {
      paired.add(sidecar);
    }

    return newInput(String(index), record, { fileName, sidecar, source, now });
  });

  const lonelySidecars = sidecars
    .filter((record) => !paired.has(record))
    .map((record, index) =>
      newInput(String(media.length + index), record, { fileName: getFileName(record.tags), source, now }),
    );

  return [...inputs, ...lonelySidecars];
};

export const flatten = (record: Record<string, unknown>): FlatRecord => {
  const format = detectFormat(record);
  const entries =
    format === TagFormat.Nested
      ? Object.entries(record).flatMap(([key, value]) =>
          key === Constants.Tags.SourceFile ? [[key, value] as const] : Object.entries(value as RawTags),
        )
      : Object.entries(record);

  const tags: RawTags = {};
  const duplicates: string[] = [];
  for (const [key, value] of entries) {
    const tag = key.split(':').at(-1) ?? key;
    if (Object.hasOwn(tags, tag)) {
      duplicates.push(tag);
      continue;
    }

    tags[tag] = value;
  }

  return { tags, format, duplicates: [...new Set(duplicates)] };
};

const detectFormat = (record: Record<string, unknown>) => {
  const keys = Object.keys(record).filter((key) => key !== Constants.Tags.SourceFile);
  if (keys.length > 0 && keys.every((key) => isPlainObject(record[key]) && !key.includes(':'))) {
    return TagFormat.Nested;
  }

  const colons = Math.max(0, ...keys.map((key) => key.split(':').length - 1));
  if (colons >= 2) {
    return TagFormat.GroupedFamilies;
  }

  return colons === 1 ? TagFormat.Grouped : TagFormat.Ungrouped;
};

const newInput = (
  id: string,
  record: FlatRecord,
  { fileName, sidecar, source, now }: { fileName: string; sidecar?: FlatRecord } & ReadOptions,
): EngineInput => {
  const modifiedAt = parseExifToolDate(record.tags.FileModifyDate);
  const createdAt = parseExifToolDate(record.tags.FileCreateDate) ?? modifiedAt;
  return {
    id,
    source,
    fileName,
    fileType: typeof record.tags.MIMEType === 'string' ? record.tags.MIMEType : null,
    tags: record.tags,
    sidecarTags: sidecar?.tags,
    file: { createdAt: createdAt ?? now, modifiedAt: modifiedAt ?? now },
    detected: {
      format: record.format,
      duplicates: record.duplicates,
      sidecarFileName: sidecar ? getFileName(sidecar.tags) : null,
      fileTimes: modifiedAt ? FileTimeSource.Tags : FileTimeSource.Assumed,
    },
  };
};

const getFileName = (tags: RawTags) => {
  const name = typeof tags.FileName === 'string' ? tags.FileName : tags.SourceFile;
  return typeof name === 'string' && name ? (name.split(/[/\\]/).at(-1) ?? name) : Constants.Input.UnknownFileName;
};

const isSidecar = (tags: RawTags) => getFileName(tags).toLowerCase().endsWith(Constants.Input.SidecarExtension);

const isSidecarOf = (sidecarName: string, mediaName: string) => {
  const sidecar = sidecarName.toLowerCase().slice(0, -Constants.Input.SidecarExtension.length);
  const media = mediaName.toLowerCase();
  return sidecar === media || sidecar === media.replace(/\.[^.]+$/, '');
};

const isPlainObject = (value: unknown) => typeof value === 'object' && value !== null && !Array.isArray(value);
