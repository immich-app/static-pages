<script lang="ts">
  import { menuManager, MenuItemType, toastManager, type ActionItem } from '@immich/ui';
  import { mdiPencilOutline, mdiPinOutline, mdiTrashCanOutline } from '@mdi/js';

  const onAction = ({ action }: { action: ActionItem }) => toastManager.show({ title: action.title });

  const items = [
    { title: 'Edit', icon: mdiPencilOutline, onAction },
    { title: 'Pin', icon: mdiPinOutline, onAction },
    MenuItemType.Divider,
    { title: 'Delete', icon: mdiTrashCanOutline, color: 'danger' as const, onAction },
  ];

  const oncontextmenu = (event: MouseEvent) => {
    event.preventDefault();
    void menuManager.show({ target: event, items });
  };
</script>

<div
  role="region"
  aria-label="Album"
  class="grid h-32 place-items-center rounded-xl border border-dashed border-light-300"
  {oncontextmenu}
>
  Right-click anywhere here
</div>
