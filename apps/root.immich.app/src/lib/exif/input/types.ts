import type { RawTags } from '@immich/exif';
import { FileTimeSource, InputSource, TagFormat } from '#lib/exif/enums.js';

export type EngineInput = {
  id: string;
  source: InputSource;
  fileName: string;
  fileType: string | null;
  tags: RawTags;
  sidecarTags?: RawTags;
  file: { createdAt: Date; modifiedAt: Date };
  detected: {
    format: TagFormat;
    duplicates: string[];
    sidecarFileName: string | null;
    fileTimes: FileTimeSource;
  };
  immich?: { serverVersion: string };
};

export type ReadResult = { inputs: EngineInput[]; error?: undefined } | { error: string; inputs?: undefined };
