<script lang="ts">
  import SidePanel from '#lib/components/SidePanel/SidePanel.svelte';
  import SidePanelSection from '#lib/components/SidePanel/SidePanelSection.svelte';

  type Props = {
    onClose?: () => void;
  };

  let { onClose }: Props = $props();

  let isOpen = $state(false);
  let isSubPanelOpen = $state(false);

  const handleClose = () => {
    isOpen = false;
    onClose?.();
  };
</script>

<button type="button" onclick={() => (isOpen = true)}>Show info</button>
<button type="button">Elsewhere</button>

{#if isOpen}
  <SidePanel title="Info" onClose={handleClose}>
    <SidePanelSection title="Details">
      <button type="button" onclick={() => (isSubPanelOpen = true)}>Edit people</button>
    </SidePanelSection>

    {#if isSubPanelOpen}
      <SidePanel title="People" onClose={() => (isSubPanelOpen = false)}>
        <p>Faces</p>
      </SidePanel>
    {/if}
  </SidePanel>
{/if}
