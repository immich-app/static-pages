<script lang="ts">
  import { setAccordionContext } from '#lib/common/context.svelte.js';
  import type { AccordionEntry, AccordionProps } from '#lib/types.js';
  import { cleanClass } from '#lib/utilities/internal.js';
  import { Accordion } from 'bits-ui';
  import { SvelteSet } from 'svelte/reactivity';

  let {
    type = 'multiple',
    disabled = false,
    ref = $bindable(null),
    class: className,
    children,
    ...restProps
  }: AccordionProps = $props();

  const entries = new SvelteSet<AccordionEntry>();

  setAccordionContext({
    register: (entry) => {
      entries.add(entry);
      return () => entries.delete(entry);
    },
  });

  const getOpenValues = () => [...entries].filter((entry) => entry.isOpen()).map((entry) => entry.value);

  const setOpenValues = (values: string[]) => {
    for (const entry of entries) {
      entry.setOpen(values.includes(entry.value));
    }
  };

  const rootClass = $derived(cleanClass('flex w-full flex-col gap-4', className));
</script>

{#if type === 'single'}
  <Accordion.Root
    bind:ref
    type="single"
    bind:value={() => getOpenValues()[0] ?? '', (value) => setOpenValues([value])}
    {disabled}
    class={rootClass}
    {...restProps}
  >
    {@render children()}
  </Accordion.Root>
{:else}
  <Accordion.Root
    bind:ref
    type="multiple"
    bind:value={getOpenValues, setOpenValues}
    {disabled}
    class={rootClass}
    {...restProps}
  >
    {@render children()}
  </Accordion.Root>
{/if}
