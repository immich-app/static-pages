<script lang="ts">
  import type { EngineRun } from '#lib/exif/engines/types.js';
  import { buildTimeline } from '#lib/exif/trace/timeline.js';
  import { Card, CardBody, Field, Heading, Switch, Text } from '@immich/ui';
  import Timeline from './Timeline.svelte';

  type Props = {
    run: EngineRun;
  };

  const { run }: Props = $props();

  let showSkipped = $state(false);

  const skippedCount = $derived(buildTimeline(run.events, { showSkipped }).skippedCount);
</script>

<Card color="secondary" class="min-w-0">
  <CardBody>
    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <Heading size="tiny">Steps</Heading>
        {#if skippedCount > 0}
          <div class="flex items-center gap-2">
            <Field label="Show skipped steps">
              <Switch bind:checked={showSkipped} />
            </Field>
          </div>
        {/if}
      </div>

      {#if run.events.length === 0}
        <Text size="small" color="muted">No steps were recorded for this result.</Text>
      {:else}
        <Timeline events={run.events} {showSkipped} />
      {/if}
    </div>
  </CardBody>
</Card>
