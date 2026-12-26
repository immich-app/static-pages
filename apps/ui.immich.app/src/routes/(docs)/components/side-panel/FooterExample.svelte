<script lang="ts">
  import { Button, HStack, IconButton, Input, SidePanel, Text } from '@immich/ui';
  import { mdiSend } from '@mdi/js';

  let isOpen = $state(true);
  let message = $state('');
  let comments = $state(Array.from({ length: 20 }, (_, index) => `Comment ${index + 1}`));

  const onsubmit = (event: Event) => {
    event.preventDefault();
    comments = [...comments, message];
    message = '';
  };
</script>

<div class="flex h-96 overflow-hidden rounded-lg border">
  <div class="flex grow items-center justify-center">
    <Button aria-expanded={isOpen} onclick={() => (isOpen = !isOpen)}>Activity</Button>
  </div>
  {#if isOpen}
    <SidePanel title="Activity" onClose={() => (isOpen = false)} class="max-sm:relative">
      {#each comments as comment, index (index)}
        <Text class="px-4 py-2">{comment}</Text>
      {/each}
      {#snippet footer()}
        <form {onsubmit}>
          <HStack>
            <Input bind:value={message} placeholder="Say something" aria-label="Comment" />
            <IconButton icon={mdiSend} aria-label="Send" type="submit" disabled={!message} shape="round" />
          </HStack>
        </form>
      {/snippet}
    </SidePanel>
  {/if}
</div>
