<script lang="ts">
  import { Button, SidePanel, SidePanelSection, Text } from '@immich/ui';

  let isOpen = $state(true);
  let isEditing = $state(false);
</script>

<div class="flex h-96 overflow-hidden rounded-lg border">
  <div class="flex grow items-center justify-center">
    <Button aria-expanded={isOpen} onclick={() => (isOpen = !isOpen)}>Info</Button>
  </div>
  {#if isOpen}
    <SidePanel title="Info" onClose={() => (isOpen = false)} class="max-sm:relative">
      <SidePanelSection title="People">
        <Button size="small" variant="outline" onclick={() => (isEditing = true)}>Edit faces</Button>
      </SidePanelSection>

      {#if isEditing}
        <SidePanel title="Edit faces" onClose={() => (isEditing = false)}>
          {#snippet controls()}
            <Button size="small" shape="round" onclick={() => (isEditing = false)}>Done</Button>
          {/snippet}
          <Text class="px-4">Escape or Back closes this sub-panel first.</Text>
        </SidePanel>
      {/if}
    </SidePanel>
  {/if}
</div>
