import { z } from 'zod';
import { Constants } from '#lib/exif/constants.js';
import { FileTimeSource, FragmentStatus, InputSource, TagFormat } from '#lib/exif/enums.js';
import { parseJson } from './json';
import type { EngineInput } from './types';

export type FragmentRead =
  | { status: FragmentStatus.None }
  | { status: FragmentStatus.Valid; input: EngineInput }
  | { status: FragmentStatus.Invalid; error: string }
  | { status: FragmentStatus.UnsupportedVersion; version: unknown };

const TagsSchema = z.record(z.string(), z.unknown());

const PayloadSchema = z.object({
  version: z.literal(Constants.Fragment.Version),
  source: z.literal('immich'),
  serverVersion: z.string(),
  fileName: z.string().min(1),
  fileType: z.string().nullable(),
  file: z.object({ createdAt: z.iso.datetime({ offset: true }), modifiedAt: z.iso.datetime({ offset: true }) }),
  tags: TagsSchema,
  sidecarTags: TagsSchema.nullable(),
  result: z.unknown().optional(),
});

export type ImmichPayload = z.input<typeof PayloadSchema>;

export const readFragment = async (fragment: string): Promise<FragmentRead> => {
  const params = new URLSearchParams(fragment.replace(/^#/, ''));
  const encoded = params.get(Constants.Fragment.InputParam);
  if (!encoded) {
    return { status: FragmentStatus.None };
  }

  const text = await inflate(encoded);
  if (text === undefined) {
    return { status: FragmentStatus.Invalid, error: 'The link is damaged or too large: its input could not be read.' };
  }

  const json = parseJson(text);
  const version = (json as { version?: unknown } | undefined)?.version;
  if (json !== undefined && version !== Constants.Fragment.Version) {
    return { status: FragmentStatus.UnsupportedVersion, version };
  }

  const payload = PayloadSchema.safeParse(json);
  if (!payload.success) {
    return { status: FragmentStatus.Invalid, error: `The link input is not valid: ${z.prettifyError(payload.error)}` };
  }

  return { status: FragmentStatus.Valid, input: toInput(payload.data) };
};

export const toFragment = async (payload: ImmichPayload) => {
  const stream = new Blob([JSON.stringify(payload)]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  const encoded = btoa(Array.from(bytes, (byte) => String.fromCodePoint(byte)).join(''))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
  return `#${Constants.Fragment.InputParam}=${encoded}`;
};

const toInput = ({ serverVersion, fileName, fileType, file, tags, sidecarTags }: z.infer<typeof PayloadSchema>) => ({
  id: '0',
  source: InputSource.Immich,
  fileName,
  fileType,
  tags,
  sidecarTags: sidecarTags ?? undefined,
  file: { createdAt: new Date(file.createdAt), modifiedAt: new Date(file.modifiedAt) },
  detected: {
    format: TagFormat.Immich,
    duplicates: [],
    sidecarFileName: sidecarTags ? Constants.Input.ImmichSidecarName : null,
    fileTimes: FileTimeSource.Immich,
  },
  immich: { serverVersion },
});

const inflate = async (encoded: string) => {
  const bytes = fromBase64Url(encoded);
  if (!bytes) {
    return;
  }

  try {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return await readLimited(stream, Constants.Fragment.MaxDecodedBytes);
  } catch {
    return;
  }
};

const readLimited = async (stream: ReadableStream<Uint8Array>, limit: number) => {
  const decoder = new TextDecoder();
  const reader = stream.getReader();
  let size = 0;
  let text = '';
  for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
    size += chunk.value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return;
    }

    text += decoder.decode(chunk.value, { stream: true });
  }

  return text + decoder.decode();
};

const fromBase64Url = (encoded: string) => {
  if (!/^[\w-]+$/.test(encoded)) {
    return;
  }

  try {
    return Uint8Array.from(atob(encoded.replaceAll('-', '+').replaceAll('_', '/')), (char) => char.codePointAt(0) ?? 0);
  } catch {
    return;
  }
};
