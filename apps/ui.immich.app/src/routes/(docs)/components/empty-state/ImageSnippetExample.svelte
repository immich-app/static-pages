<script lang="ts">
  import { EmptyState, Icon } from '@immich/ui';
  import { mdiMagnify } from '@mdi/js';
</script>

<EmptyState title="No results" description="Try a different search term">
  {#snippet image()}
    <div class="flex size-20 items-center justify-center rounded-full bg-primary-100 text-primary">
      <Icon icon={mdiMagnify} size="2.5rem" />
    </div>
  {/snippet}
</EmptyState>
