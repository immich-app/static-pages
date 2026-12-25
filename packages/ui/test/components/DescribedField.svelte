<script lang="ts">
  import Field from '#lib/components/Field/Field.svelte';
  import HelperText from '#lib/components/HelperText/HelperText.svelte';
  import Input from '#lib/components/Input/Input.svelte';
  import Link from '#lib/components/Link/Link.svelte';
  import Switch from '#lib/components/Switch/Switch.svelte';

  type Props = {
    input: 'input' | 'switch';
    invalid?: boolean;
    dirty?: boolean;
    helperText?: string;
    linkDescription?: boolean;
    hintId?: string;
  };

  const { input, invalid, dirty, helperText, linkDescription, hintId }: Props = $props();
</script>

<Field label="Name" {invalid} {dirty} description={linkDescription ? linkSnippet : 'Plain description'}>
  {#if input === 'input'}
    <Input aria-describedby={hintId} />
  {:else}
    <Switch aria-describedby={hintId} />
  {/if}
  {#if helperText}
    <HelperText>{helperText}</HelperText>
  {/if}
</Field>

{#if hintId}
  <p id={hintId}>Set by environment</p>
{/if}

{#snippet linkSnippet()}
  See <Link href="https://example.com">the docs</Link>
{/snippet}
