<script lang="ts">
  import { Constants } from '#lib/exif/constants.js';
  import { readExifToolJson } from '#lib/exif/input/exiftool-json.js';
  import type { EngineInput } from '#lib/exif/input/types.js';
  import { session } from '#lib/exif/session.svelte.js';
  import { Icon, Text, Textarea } from '@immich/ui';
  import { mdiFileUploadOutline } from '@mdi/js';
  import { InputSource } from '#lib/exif/enums.js';

  type Props = {
    text?: string;
    onAdded?: () => void;
  };

  let { text = $bindable(''), onAdded }: Props = $props();

  let dragging = $state(false);
  let fileInput = $state<HTMLInputElement>();

  const run = async (work: () => Promise<void>) => {
    session.busy = true;
    try {
      await work();
    } finally {
      session.busy = false;
    }
  };

  export const submit = () =>
    run(async () => {
      const result = readExifToolJson(text, { source: InputSource.Paste, now: new Date() });
      if (result.error !== undefined) {
        session.fail(result.error);
        return;
      }

      await session.add(result.inputs);
      onAdded?.();
    });

  const handleFiles = (files: File[]) => {
    if (files.length === 0) {
      return;
    }

    return run(async () => {
      const { inputs, warnings } = await readJsonFiles(files);
      if (inputs.length === 0) {
        session.fail(warnings.join(' ') || 'No metadata found in these files.');
        return;
      }

      await session.add(inputs, warnings);
      onAdded?.();
    });
  };

  const isJsonFile = (file: File) =>
    file.type === Constants.Input.JsonMimeType || file.name.toLowerCase().endsWith(Constants.Input.JsonExtension);

  const readJsonFiles = async (files: File[]) => {
    const inputs: EngineInput[] = [];
    const warnings: string[] = [];
    for (const file of files) {
      if (!isJsonFile(file)) {
        warnings.push(`${file.name}: not a JSON file. Run ExifTool on it and add the JSON.`);
        continue;
      }

      const result = readExifToolJson(await file.text(), { source: InputSource.JsonFile, now: new Date() });
      if (result.error !== undefined) {
        warnings.push(`${file.name}: ${result.error}`);
        continue;
      }

      inputs.push(...result.inputs);
    }

    return { inputs, warnings };
  };

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    dragging = false;
    return handleFiles([...(event.dataTransfer?.files ?? [])]);
  };
</script>

<div class="flex flex-col gap-4">
  <button
    type="button"
    class="flex min-h-32 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center {dragging
      ? 'border-primary bg-primary/10'
      : 'border-gray-300 dark:border-gray-700'}"
    ondragover={(event) => {
      event.preventDefault();
      dragging = true;
    }}
    ondragleave={() => (dragging = false)}
    ondrop={handleDrop}
    onclick={() => fileInput?.click()}
  >
    <Icon icon={mdiFileUploadOutline} size="2rem" class="text-primary" />
    <Text fontWeight="semi-bold">Drop ExifTool JSON files, or click to choose</Text>
    {#if session.busy}
      <Text size="small">Reading…</Text>
    {/if}
  </button>
  <input
    bind:this={fileInput}
    type="file"
    multiple
    class="hidden"
    accept={Constants.Input.FileAccept}
    onchange={(event) => handleFiles([...(event.currentTarget.files ?? [])])}
  />
  <Textarea
    bind:value={text}
    placeholder={'[{ "SourceFile": "IMG_0001.jpg", "DateTimeOriginal": "2024:06:01 14:30:00", … }]'}
    class="min-h-32 font-mono text-xs"
    aria-label="ExifTool JSON"
  />
</div>
