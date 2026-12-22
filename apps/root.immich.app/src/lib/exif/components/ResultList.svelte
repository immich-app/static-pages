<script lang="ts">
  import { session } from '#lib/exif/session.svelte.js';
  import { Button, Text } from '@immich/ui';
  import { mdiDeleteSweepOutline } from '@mdi/js';
  import ResultRows from './ResultRows.svelte';
</script>

<div class="flex flex-col gap-3">
  <div class="flex flex-wrap items-center justify-between gap-2">
    <Text>{session.items.length} {session.items.length === 1 ? 'file' : 'files'}</Text>
    <Button
      size="small"
      variant="ghost"
      color="secondary"
      shape="round"
      leadingIcon={mdiDeleteSweepOutline}
      class="whitespace-nowrap"
      onclick={() => session.clear()}
    >
      Clear all
    </Button>
  </div>
  <Text size="small" color="muted">
    Files are remembered in this browser only, with their metadata such as the GPS location.
  </Text>
  <ResultRows items={session.items} />
</div>
