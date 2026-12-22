<script lang="ts">
  import { TagStatus } from '#lib/exif/enums.js';
  import type { TagRow } from '#lib/exif/trace/tag-usage.js';
  import { Icon, Text } from '@immich/ui';
  import { mdiCheckCircle, mdiEyeOffOutline, mdiMinusCircleOutline } from '@mdi/js';

  type Props = { rows: TagRow[]; empty: string };

  const { rows, empty }: Props = $props();

  const indicators: Record<TagStatus, { icon: string; class: string }> = {
    [TagStatus.Used]: { icon: mdiCheckCircle, class: 'text-success' },
    [TagStatus.Skipped]: { icon: mdiMinusCircleOutline, class: 'text-muted' },
    [TagStatus.NotRead]: { icon: mdiEyeOffOutline, class: 'text-muted' },
  };
</script>

{#if rows.length === 0}
  <Text size="small" color="muted">{empty}</Text>
{:else}
  <ul class="flex flex-col divide-y divide-(--immich-ui-default-border)">
    {#each rows as { tag, value, usage } (tag)}
      <li class="flex min-w-0 gap-2 py-1.5">
        <span class="flex w-4 shrink-0 pt-0.5">
          {#if usage}
            {@const indicator = indicators[usage.status]}
            <Icon icon={indicator.icon} size="1rem" class={indicator.class} aria-hidden />
          {/if}
        </span>
        <span class="flex min-w-0 grow flex-col gap-0.5">
          <span class="flex flex-wrap gap-x-3 font-mono text-sm">
            <span class="font-semibold">{tag}</span>
            <span class="min-w-0 wrap-anywhere">{JSON.stringify(value)}</span>
          </span>
          {#if usage}
            <Text size="tiny" color="muted">{usage.note}</Text>
          {/if}
        </span>
      </li>
    {/each}
  </ul>
{/if}
