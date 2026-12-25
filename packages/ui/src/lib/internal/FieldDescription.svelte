<script lang="ts">
  import Text from '#lib/components/Text/Text.svelte';
  import type { TextColor } from '#lib/types.js';
  import type { Snippet } from 'svelte';

  type Props = {
    id?: string;
    description: string | Snippet;
    color?: TextColor;
    class?: string;
  };

  const { id, description, color = 'muted', class: className }: Props = $props();
</script>

<Text {color} size="small" {id} class={className}>
  {#if typeof description === 'string'}
    {description}
  {:else}
    {@render description()}
  {/if}
</Text>
