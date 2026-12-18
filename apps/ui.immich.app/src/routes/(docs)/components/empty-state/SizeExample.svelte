<script lang="ts">
  import ComponentSizes from '#lib/components/ComponentSizes.svelte';
  import { EmptyState, Stack, Text } from '@immich/ui';
  import { mdiPlus, mdiTrashCanOutline } from '@mdi/js';
</script>

<Stack gap={4}>
  <ComponentSizes>
    {#snippet child({ size, label })}
      <div>
        <Text class="mb-1" fontWeight="bold">{label}</Text>
        <EmptyState
          {size}
          icon={mdiTrashCanOutline}
          title="Trash is empty"
          description="Deleted items show up here"
          action={{ title: 'Add', icon: mdiPlus, href: '#' }}
        />
      </div>
    {/snippet}
  </ComponentSizes>
</Stack>
