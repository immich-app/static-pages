<script lang="ts">
  import {
    ActionButton,
    ContextMenuButton,
    MenuItemType,
    Stack,
    Text,
    toastManager,
    type ActionItem,
  } from '@immich/ui';
  import { mdiDownload, mdiHeartOutline, mdiShareVariant, mdiTrashCanOutline, mdiVideoOutline } from '@mdi/js';

  let opened = $state(0);

  const onAction = ({ action }: { action: ActionItem }) => toastManager.show({ title: action.title });

  const Share: ActionItem = { title: 'Share', icon: mdiShareVariant, onAction };
  const Favorite: ActionItem = { title: 'Favorite', icon: mdiHeartOutline, shortcuts: { key: 'f' }, onAction };
  const Download: ActionItem = {
    title: 'Download',
    description: 'Includes edits',
    icon: mdiDownload,
    shortcuts: { key: 'd', shift: true },
    onAction,
  };
  const PlayOriginal: ActionItem = { title: 'Play original video', icon: mdiVideoOutline, disabled: true, onAction };
  const Delete: ActionItem = { title: 'Delete', icon: mdiTrashCanOutline, color: 'danger', onAction };
</script>

<Stack gap={2}>
  <div class="flex items-center gap-1">
    <ActionButton action={Share} />
    <ActionButton action={Favorite} />
    <ContextMenuButton
      aria-label="More"
      onOpen={() => opened++}
      items={[Download, PlayOriginal, MenuItemType.Divider, Delete]}
    />
  </div>
  <Text size="small" color="muted">Menu opened {opened} times</Text>
</Stack>
