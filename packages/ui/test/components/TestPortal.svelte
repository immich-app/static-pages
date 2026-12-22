<script lang="ts">
  import Portal from '#lib/components/Portal/Portal.svelte';

  type Props = {
    to?: string;
    disabled?: boolean;
  };

  const { to, disabled }: Props = $props();
</script>

<div id="portal-target" data-testid="target"></div>
<div data-testid="host">
  <Portal {to} {disabled}>
    <p>Portal content</p>
  </Portal>
</div>
