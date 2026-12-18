<script lang="ts">
  import { EmptyState } from '@immich/ui';
  import { mdiLockOutline } from '@mdi/js';
</script>

<EmptyState
  class="border border-dashed border-primary/40 bg-primary/5"
  icon={mdiLockOutline}
  title="Locked folder is empty"
  description="Move photos here to hide them from your timeline"
/>
