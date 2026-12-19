<script lang="ts">
  import { formatDate, formatTime, formatZone } from '#lib/exif/engines/format.js';
  import type { SessionItem } from '#lib/exif/session.svelte.js';
  import { Card, Text } from '@immich/ui';
  import ConfidenceBadge from './ConfidenceBadge.svelte';

  type Props = {
    item: SessionItem;
  };

  const { item }: Props = $props();

  const run = $derived(item.run);
  const dateId = $props.id();
  const zoneId = `${dateId}-zone`;
</script>

{#snippet heading(id: string, text: string)}
  <Text {id} size="tiny" color="muted" class="font-medium tracking-wide uppercase">{text}</Text>
{/snippet}

<section aria-label="Result">
  <Card color="primary">
    <div class="flex flex-col p-5">
      {#if run.summary}
        {@const summary = run.summary}
        {@const time = formatTime(summary)}
        <div class="flex flex-col sm:flex-row">
          <div role="group" aria-labelledby={dateId} class="flex flex-col items-start gap-2 pb-5 sm:pe-6 sm:pb-0">
            {@render heading(dateId, 'Date and time')}
            <div class="flex flex-col gap-1">
              <span class="text-3xl font-semibold tabular-nums sm:text-4xl">{time ?? formatDate(summary)}</span>
              {#if time}
                <Text size="large">{formatDate(summary)}</Text>
              {/if}
            </div>
            <ConfidenceBadge subject="date" level={summary.confidence.date} score={summary.confidence.dateScore} />
          </div>

          <div
            role="group"
            aria-labelledby={zoneId}
            class="flex flex-col items-start gap-2 border-t border-primary-200 pt-5 sm:min-w-56 sm:border-s sm:border-t-0 sm:ps-6 sm:pt-0 dark:border-primary-300"
          >
            {@render heading(zoneId, 'Time zone')}
            {#if summary.timeZone}
              <span class="text-2xl font-semibold sm:text-3xl">{formatZone(summary.timeZone)}</span>
              <ConfidenceBadge
                subject="zone"
                level={summary.confidence.timeZone}
                score={summary.confidence.timeZoneScore}
              />
            {:else}
              <span class="text-2xl font-semibold text-gray-500 sm:text-3xl dark:text-gray-400">No time zone</span>
              <Text size="small" color="muted">Immich shows this time as written.</Text>
            {/if}
          </div>
        </div>
      {:else}
        <Text>No result: {run.error}</Text>
      {/if}
    </div>
  </Card>
</section>
