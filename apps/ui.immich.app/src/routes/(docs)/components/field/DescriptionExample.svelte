<script lang="ts">
  import { Field, HelperText, Input, Link } from '@immich/ui';

  const saved = 'https://photos.local';
  let value = $state('ftp://photos.local');
  const invalid = $derived(value.length > 0 && !value.startsWith('http'));
</script>

<Field label="Server URL" {invalid} dirty={value !== saved}>
  {#snippet description()}
    Where the server is reached. See the <Link href="https://docs.immich.app">docs</Link>.
  {/snippet}
  <Input bind:value placeholder="https://" />
  {#if invalid}
    <HelperText color="danger">Must start with http</HelperText>
  {/if}
</Field>
