<script lang="ts">
  import Accordion from '#lib/components/Accordion/Accordion.svelte';
  import AccordionItem from '#lib/components/Accordion/AccordionItem.svelte';
  import { untrack } from 'svelte';

  type Item = { title: string; open?: boolean; disabled?: boolean };

  type Props = {
    type?: 'single' | 'multiple';
    items: Item[];
    onOpenChange?: (title: string, open: boolean) => void;
  };

  const { type, items, onOpenChange }: Props = $props();

  const states = $state(untrack(() => items.map((item) => ({ ...item, open: item.open ?? false }))));
</script>

<Accordion {type}>
  {#each states as item (item.title)}
    <AccordionItem
      title={item.title}
      description="{item.title} description"
      disabled={item.disabled}
      bind:open={item.open}
      onOpenChange={(open) => onOpenChange?.(item.title, open)}
    >
      <p>{item.title} content</p>
    </AccordionItem>
  {/each}
</Accordion>

{#each states as item (item.title)}
  <span data-testid="state-{item.title}">{item.open}</span>
{/each}
