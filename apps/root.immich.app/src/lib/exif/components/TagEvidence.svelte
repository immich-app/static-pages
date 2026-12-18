<script lang="ts">
  import type { TagReport, TagRow } from '#lib/exif/trace/tag-usage.js';
  import { Card, CardBody, Field, Heading, Stack, Switch, Text } from '@immich/ui';
  import TagTable from './TagTable.svelte';

  type Props = { report: TagReport };

  const { report }: Props = $props();

  let showAll = $state(false);

  const hiddenCount = $derived(
    [...report.media, ...(report.sidecar ?? [])].filter(({ isRelevant }) => !isRelevant).length,
  );
  const shown = (rows: TagRow[]) => (showAll ? rows : rows.filter(({ isRelevant }) => isRelevant));
</script>

{#snippet group(title: string)}
  <Text size="small" fontWeight="semi-bold" color="muted">{title}</Text>
{/snippet}

<Card color="secondary" class="min-w-0">
  <CardBody>
    <Stack gap={4}>
      <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <Heading size="tiny" tag="h3">Tags</Heading>
        {#if hiddenCount > 0}
          <div class="flex items-center gap-2">
            <Field label="Show all tags">
              <Switch bind:checked={showAll} />
            </Field>
          </div>
        {/if}
      </div>
      <TagTable rows={shown(report.media)} empty="No date, zone, location or date-like tags." />
      {#if report.sidecar}
        <Stack gap={1}>
          {@render group('Sidecar tags')}
          <TagTable rows={shown(report.sidecar)} empty="No date, zone, location or date-like tags in the sidecar." />
        </Stack>
      {/if}
    </Stack>
  </CardBody>
</Card>
