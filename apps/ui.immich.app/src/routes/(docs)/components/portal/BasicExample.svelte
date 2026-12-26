<script lang="ts">
  import { Button, Portal } from '@immich/ui';

  let open = $state(false);
</script>

<Button onclick={() => (open = !open)}>{open ? 'Hide' : 'Show'} banner</Button>

{#if open}
  <Portal>
    <div class="fixed inset-x-0 bottom-0 z-50 bg-primary p-4 text-center text-light">
      Rendered at the end of the body
    </div>
  </Portal>
{/if}
