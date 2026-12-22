<script lang="ts">
  import { Button, modalManager } from '@immich/ui';
  import { mdiConsole } from '@mdi/js';
  import CommandModal from './CommandModal.svelte';
</script>

<Button
  color="secondary"
  variant="outline"
  shape="round"
  leadingIcon={mdiConsole}
  onclick={() => modalManager.show(CommandModal)}
>
  How to get the JSON
</Button>
