<script lang="ts">
  import { EmptyState, Stack, toastManager } from '@immich/ui';
  import { mdiBookshelf, mdiPlus, mdiUpload } from '@mdi/js';
</script>

<Stack gap={4}>
  <EmptyState
    icon={mdiUpload}
    description="No photos yet. Upload some to get started"
    action={{ title: 'Upload', icon: mdiUpload, onAction: () => toastManager.show({ title: 'Upload clicked' }) }}
  />
  <EmptyState
    icon={mdiBookshelf}
    description="No external libraries"
    action={{ title: 'Create library', icon: mdiPlus, color: 'secondary', href: '#' }}
  />
</Stack>
