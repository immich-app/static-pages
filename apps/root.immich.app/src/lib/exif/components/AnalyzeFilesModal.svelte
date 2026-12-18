<script lang="ts">
  import { Alert, Button, Modal, ModalBody, ModalFooter, Stack } from '@immich/ui';
  import { mdiShieldLockOutline } from '@mdi/js';
  import CommandButton from './CommandButton.svelte';
  import InputPanel from './InputPanel.svelte';
  import { session } from '#lib/exif/session.svelte.js';

  type Props = {
    onClose: () => void;
  };

  const { onClose }: Props = $props();

  let panel = $state<InputPanel>();
  let text = $state('');
</script>

<Modal title="Analyze files" size="large" {onClose}>
  <ModalBody>
    <Stack gap={4}>
      <Alert color="info" shape="rectangle" icon={mdiShieldLockOutline}>
        Everything is analyzed in your browser. Nothing is uploaded.
      </Alert>
      <InputPanel bind:this={panel} bind:text onAdded={onClose} />
      <div>
        <CommandButton />
      </div>
    </Stack>
  </ModalBody>
  <ModalFooter>
    <div class="flex w-full gap-2">
      <Button color="secondary" shape="round" fullWidth onclick={onClose}>Cancel</Button>
      <Button
        shape="round"
        fullWidth
        disabled={text.trim() === ''}
        loading={session.busy}
        onclick={() => panel?.submit()}
      >
        Done
      </Button>
    </div>
  </ModalFooter>
</Modal>
