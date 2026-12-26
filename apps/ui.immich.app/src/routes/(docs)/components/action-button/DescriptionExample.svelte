<script lang="ts">
  import { ActionButton, toastManager, type ActionItem } from '@immich/ui';
  import { mdiDeleteRestore } from '@mdi/js';

  const Restore: ActionItem = {
    title: 'Restore',
    description: 'Removal scheduled for May 1',
    icon: mdiDeleteRestore,
    color: 'primary',
    onAction: () => toastManager.show({ title: 'Restored' }),
  };
</script>

<div class="flex items-center gap-2">
  <ActionButton action={Restore} />
  <ActionButton action={Restore} type="button" />
</div>
