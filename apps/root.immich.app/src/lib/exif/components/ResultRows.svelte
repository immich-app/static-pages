<script lang="ts">
  import { FileKind } from '#lib/exif/enums.js';
  import { toFileKind } from '#lib/exif/input/file-kind.js';
  import type { SessionItem } from '#lib/exif/session.svelte.js';
  import { Routes } from '#lib/route.js';
  import { Icon } from '@immich/ui';
  import {
    mdiCellphoneScreenshot,
    mdiChevronRight,
    mdiFileOutline,
    mdiImageOutline,
    mdiScanner,
    mdiVideoOutline,
  } from '@mdi/js';
  import { Confidence } from '@immich/exif';
  import { DateTime } from 'luxon';
  import ConfidenceDot from './ConfidenceDot.svelte';

  type Props = {
    items: SessionItem[];
  };

  const { items }: Props = $props();

  const kindIcons: Record<FileKind, string> = {
    [FileKind.Photo]: mdiImageOutline,
    [FileKind.Video]: mdiVideoOutline,
    [FileKind.Screenshot]: mdiCellphoneScreenshot,
    [FileKind.Scan]: mdiScanner,
    [FileKind.File]: mdiFileOutline,
  };

  const toDetail = ({ input, example, addedAt, saveError }: SessionItem) => {
    if (example) {
      return input.fileName;
    }

    if (saveError) {
      return `Not saved: ${saveError}`;
    }

    return addedAt ? `Added ${DateTime.fromJSDate(addedAt).toRelative()}` : '';
  };
</script>

<ul
  class="-mx-4 flex flex-col divide-y divide-(--immich-ui-default-border) border-y border-(--immich-ui-default-border) bg-light-100 sm:mx-0 sm:overflow-hidden sm:rounded-2xl sm:border-x sm:shadow-sm"
>
  {#each items as item (item.input.id)}
    {@const { input, run, example } = item}
    {@const summary = run.summary}
    <li class="flex items-center hover:bg-light-200">
      <a
        href={Routes.datetimeAnalyzerInput(input.id)}
        class="group flex min-w-0 grow items-center gap-2 py-2.5 ps-3 pe-2 text-start sm:gap-3"
      >
        <span
          class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-light-200 text-muted group-hover:bg-light-300"
        >
          <Icon icon={kindIcons[example?.kind ?? toFileKind(input.fileType)]} size="20" aria-hidden />
        </span>
        <span data-row-main class="flex min-w-0 grow flex-col">
          <span class="truncate text-sm/5 font-semibold text-black dark:text-white">
            {example?.label ?? input.fileName}
          </span>
          <span class="truncate font-mono text-[0.6875rem]/4 text-muted">{toDetail(item)}</span>
        </span>
        <span
          data-row-confidence
          class="flex shrink-0 flex-col items-start text-[0.6875rem] whitespace-nowrap text-muted sm:text-xs"
        >
          {#if summary?.confidence}
            {@const { date, timeZone } = summary.confidence}
            {#if date === timeZone}
              <ConfidenceDot subject="both" level={date} />
            {:else}
              <ConfidenceDot subject="date" level={date} />
              {#if timeZone !== Confidence.None}
                <ConfidenceDot subject="zone" level={timeZone} />
              {/if}
            {/if}
          {/if}
        </span>

        <Icon icon={mdiChevronRight} size="20" class="shrink-0 text-muted" aria-hidden />
      </a>
    </li>
  {/each}
</ul>
