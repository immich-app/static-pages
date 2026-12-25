<script lang="ts">
  import { Button, IconButton, SidePanel, SidePanelSection, Text } from '@immich/ui';
  import { mdiPencil, mdiShareVariant } from '@mdi/js';

  let isOpen = $state(true);
</script>

<div class="flex h-96 overflow-hidden rounded-lg border">
  <div class="flex grow items-center justify-center">
    <Button aria-expanded={isOpen} onclick={() => (isOpen = !isOpen)}>Info</Button>
  </div>
  {#if isOpen}
    <SidePanel title="Info" onClose={() => (isOpen = false)} class="max-sm:relative">
      {#snippet controls()}
        <IconButton icon={mdiShareVariant} aria-label="Share" shape="round" variant="ghost" color="secondary" />
      {/snippet}
      <SidePanelSection title="People">
        {#snippet controls()}
          <IconButton icon={mdiPencil} aria-label="Edit people" size="small" variant="ghost" color="secondary" />
        {/snippet}
        <Text>Ada Lovelace, Alan Turing</Text>
      </SidePanelSection>
      <SidePanelSection title="Details">
        <Text>IMG_20261224_101500.jpg</Text>
        <Text size="small" color="muted">4032 × 3024 · 3.2 MB</Text>
      </SidePanelSection>
      <SidePanelSection title="Appears in">
        {#each ['Christmas 2026', 'Family', 'Winter trips', 'Favorites'] as album (album)}
          <Text class="py-2">{album}</Text>
        {/each}
      </SidePanelSection>
    </SidePanel>
  {/if}
</div>
